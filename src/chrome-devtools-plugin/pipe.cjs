"use strict";

const {spawn}=require("node:child_process");
const fs=require("node:fs");
const path=require("node:path");

// Chromium's --remote-debugging-pipe reads fd 3 and writes fd 4. Messages are NUL terminated.
function launch({highRefresh=false,displayScale=1,chrome,temporary,profile:stored,observe=()=>{},event,exit}) {
  fs.mkdirSync(temporary,{recursive:true,mode:0o700});
  if(stored){
    fs.mkdirSync(stored,{recursive:true,mode:0o700});
    if(fs.realpathSync(stored)!==path.resolve(stored))throw Error("Invalid profile directory");
  }
  const profile=stored||fs.mkdtempSync(path.join(temporary,"temporary-"));
  const child=spawn(chrome,["--headless=new",...(highRefresh?["--disable-frame-rate-limit"]:[]),"--no-first-run","--no-default-browser-check",
    "--disable-background-networking","--disable-sync","--disable-extensions","--disable-component-update",
    "--disable-save-password-bubble","--no-startup-window","--remote-debugging-pipe","--user-data-dir="+profile,
    "--window-size=440,820","--force-device-scale-factor="+displayScale],{stdio:["ignore","ignore","ignore","pipe","pipe"]});
  observe(child,"Chromium");
  const waiting=new Map();
  let sequence=0,parts=[],closed=false;
  function lost() {
    if(closed)return;
    closed=true;
    for(const response of waiting.values())response.reject(Error("Browser disconnected"));
    waiting.clear();
    exit();
  }
  let resolveExit;
  const exited = new Promise(resolve=>{resolveExit=resolve;});
  function cleanup(){
    lost();
    if(stored)return resolveExit();
    fs.rm(profile,{recursive:true,force:true,maxRetries:8},resolveExit);
  }
  child.on("error",cleanup);
  child.once("exit",cleanup);
  const input=child.stdio[3],output=child.stdio[4];
  input.on("error",lost);
  output.on("error",lost);
  output.on("end",lost);
  output.setEncoding("utf8");
  output.on("data",data=>{
    // A screencast packet spans many pipe reads. Scan each chunk only once.
    for(let end;(end=data.indexOf("\0"))>=0;) {
      parts.push(data.slice(0,end));
      const record=parts.length===1?parts[0]:parts.join("");
      parts=[];
      data=data.slice(end+1);
      if(!record)continue;
      let packet;
      try{packet=JSON.parse(record);}catch{continue;}
      const response=waiting.get(packet.id);
      if(response){
        waiting.delete(packet.id);
        if(packet.error)response.reject(Error("Chromium rejected "+response.method+" ("+packet.error.code+")"));
        else response.resolve(packet.result);
      }else if(packet.method)event(packet);
    }
    if(data)parts.push(data);
  });
  function send(method,params={},sessionId) {
    if(closed)return Promise.reject(Error("Browser disconnected"));
    const id=++sequence;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{
        waiting.delete(id);
        reject(Error("No response from "+method));
      },method==="Target.setDiscoverTargets"?45000:12000);
      waiting.set(id,{method,resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});
      input.write(JSON.stringify({id,method,params,sessionId})+"\0");
    });
  }
  async function close() {
    if(!closed)await send("Browser.close").catch(()=>{});
    const timer=setTimeout(()=>{if(child.exitCode===null)child.kill();},3000);
    await exited;
    clearTimeout(timer);
  }
  return {send,close};
}
module.exports={launch};
