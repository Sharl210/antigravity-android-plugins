"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {once}=require("node:events");
const {create,urlFor}=require("../src/chrome-devtools-plugin/browser.cjs");

test("only web addresses without inline credentials",()=>{
  for(const url of ["file:///etc/hosts","javascript:alert(1)","https://user@example.org","chrome://settings/","data:,bad"])
    assert.throws(()=>urlFor(url));
  assert.equal(urlFor("example.org"),"https://example.org/");
});

test("private pipe, two real pages, versioning and user takeover",{timeout:105000},async t=>{
  const dir=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"ce-chrome-"));
  const fixture=http.createServer((req,res)=>{
    if(req.url==="/slow")return;
    res.setHeader("Content-Type","text/html");
    res.end('<html><head><title>demo</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+
      (req.url==="/private"?'<input type="password"><section style="overflow:auto;height:120px"><div style="height:1000px"></div></section><div style="height:4000px"></div>':'<button style="width:220px;height:110px" onclick="this.innerText=123">Select</button>')+'</body></html>');
  });
  fixture.listen(0,"127.0.0.1");
  await once(fixture,"listening");
  const url="http://127.0.0.1:"+fixture.address().port;
  let starts=0,fast=false;
  const b=create({chrome:process.env.CHROME,temporary:dir,observe:()=>starts++,launch:opts=>{
    fast=opts.highRefresh;
    const pipe=require("../src/chrome-devtools-plugin/pipe.cjs");
    return pipe.launch({...opts,event:msg=>{
      if(process.env.CE_TEST_EVENTS&&["Target.targetInfoChanged","Target.targetDestroyed","Page.frameNavigated"].includes(msg.method))
        console.log(msg.method,msg.params?.targetInfo?.title,msg.params?.targetInfo?.url||msg.params?.frame?.url);
      opts.event(msg);
    }});
  }});
  t.after(async()=>{
    await b.stop();
    fixture.closeAllConnections();
    fixture.close();
    assert.deepEqual(fs.readdirSync(dir),[]);
    fs.rmdirSync(dir);
  });
  const a={owner:"owner",workspace:"project",threadId:"A",validate:()=>true};
  const peer={...a,threadId:"B"};
  const call=(name,args={},ctx=a)=>b.call({name:"browser_"+name,arguments:args},ctx);
  assert.deepEqual(await call("tabs"),{tabs:[]});
  assert.equal(starts,0);
  const first=(await b.ui({action:"open",url,dpr:2,refreshHz:240})).tab;
  assert.equal(fast,true);
  const second=(await b.ui({action:"open",url})).tab;
  assert.equal(starts,1);
  const get=async id=>(await b.ui({action:"list"})).tabs.find(t=>t.tab===id);
  async function waitFor(id,predicate){
    for(let i=0;i<120;i++){
      const state=await get(id);
      if(predicate(state))return state;
      await new Promise(resolve=>setTimeout(resolve,40));
    }
    throw Error("Unexpected page state "+JSON.stringify(await get(id)));
  }
  const page=await waitFor(first,s=>s?.title==="demo");
  const ref={tab:first,version:page.version};
  const coords={...ref,x:48,y:44};
  const frame=await b.ui({action:"frame",...ref});
  assert(Buffer.from(frame.image,"base64").length>1500);
  await b.ui({action:"resize",...ref,width:440,height:820,dpr:2});
  const sharp=await b.ui({action:"frame",sharp:true,...ref});
  assert.equal(sharp.mime,"image/png");
  assert.equal(Buffer.from(sharp.image,"base64").readUInt32BE(16),880);
  for(const dpr of [2,3,2]){
    await b.ui({action:"resize",...ref,width:440,height:820,dpr});
    const moving=await b.ui({action:"frame",motion:true,...ref});
    const data=Buffer.from(moving.image,"base64");
    const sof=data.indexOf(Buffer.from([255,192]));
    assert(sof>0);
    assert.equal(data.readUInt16BE(sof+7),440*dpr);
    assert.equal(data.readUInt16BE(sof+5),820*dpr);
  }
  const current=await get(first);
  const live={...ref,layout:current.layout,stream:true};
  await assert.rejects(b.ui({...live,action:"frame",layout:live.layout-1}),/changed/);
  await assert.rejects(b.ui({...live,action:"scroll",layout:live.layout-1,delta:20}),/changed/);
  await b.ui({...live,action:"frame",sharp:true,stream:false});
  const direct=await b.ui({...live,action:"frame",refreshHz:240});
  assert.ok(Buffer.from(direct.image,"base64").indexOf(Buffer.from([255,192]))>0);
  let data;
  for(let i=0;i<5&&!data;i++){
    await b.ui({...live,action:"scroll",delta:12,horizontal:0});
    const next=await b.ui({...live,action:"frame"});
    assert.equal(next.tabs,undefined);
    if(next.image)data=Buffer.from(next.image,"base64");
  }
  assert.ok(data);
  const marker=data.indexOf(Buffer.from([255,192]));
  assert.ok(marker>0);
  assert.equal(data.readUInt16BE(marker+7),880);
  assert.equal(data.readUInt16BE(marker+5),1640);
  await b.ui({...live,action:"scroll",delta:-60,horizontal:0});
  await b.ui({...live,action:"frame",sharp:true,stream:false});
  assert.deepEqual((await call("tabs")).tabs,[]);
  const picked=await b.ui({action:"pick",...coords});
  assert.equal(picked.element.text,"Select");
  assert.match(picked.element.selector,/button:nth-child/);
  await b.ui({action:"share",...ref,recipient:a,write:true,debug:true});
  assert.equal((await call("tabs")).tabs.length,1);
  assert.equal((await call("element",{...ref,ref:picked.element.ref})).element.text,"Select");
  await assert.rejects(call("element",{...ref,ref:"wrong"}));
  assert.equal((await call("tabs",{},{...peer,parents:["A"]})).tabs[0].write,true);
  await b.ui({action:"share",...ref,recipient:a,all:true,write:true});
  assert.equal((await call("tabs",{},{...peer,workspace:"other"})).tabs[0].write,true);
  assert.equal((await call("tabs",{},{...peer,owner:"unknown"})).tabs.length,0);
  await b.ui({action:"revoke",...ref,key:"all"});
  await b.ui({action:"share",...ref,recipient:a,write:true,debug:true});
  assert.equal((await call("tabs",{},peer)).tabs.length,0);
  await assert.rejects(call("click",coords,peer));
  assert((await call("debug",ref)).diagnostics.metrics.length);
  await b.ui({action:"share",...ref,recipient:peer});
  await assert.rejects(call("click",coords,peer));
  await assert.rejects(call("debug",ref,peer));
  assert.equal((await get(first)).control,"manual");
  assert.equal((await call("input",{...ref,text:"大熊猫"})).status,"not_executed");
  assert.equal((await get(first)).control,"manual");
  await call("click",coords);
  assert.equal((await get(first)).control,"ai");
  assert.equal((await b.ui({...coords,action:"click"})).error,"aiControl");
  assert.ok((await b.ui({...coords,action:"pick"})).element);
  await new Promise(resolve=>setTimeout(resolve,150));
  assert.match((await call("snapshot",ref,peer)).content.text,/123/);
  await b.ui({action:"take",...ref});
  assert.deepEqual(await call("click",coords),{status:"user_takeover",executed:false,message:"用户正在接手中",retryable:false});
  assert.ok((await call("screenshot",ref)).content[0].data);
  assert.equal((await get(first)).control,"user");
  assert.equal((await get(first)).paused,"A");
  await b.ui({action:"resume",...ref});
  assert.equal((await call("tabs")).tabs[0].write,true);
  assert.equal((await call("tabs",{},peer)).tabs[0].write,false);
  await b.ui({action:"take",...ref});
  await b.ui({action:"revoke",key:"A",...ref});
  await assert.rejects(b.ui({action:"resume",...ref}));
  await b.ui({action:"share",...ref,recipient:a,write:true,debug:true});
  await b.ui({action:"take",...ref});
  await b.ui({action:"reload",...ref});
  const newer=await waitFor(first,s=>s?.version!==page.version);
  await assert.rejects(call("snapshot",ref));
  await b.ui({action:"navigate",tab:first,version:newer.version,url:url+"/private"});
  const privatePage=await waitFor(first,s=>s?.url.endsWith("/private")&&s.version!==newer.version);
  await new Promise(resolve=>setTimeout(resolve,100));
  const login={tab:first,version:privatePage.version};
  const slide=(y,delta,gesture)=>b.ui({...login,action:"scroll",gesture,phase:"end",x:80,y,delta,horizontal:0});
  const edge=await slide(200,-100,1);
  assert.equal(edge.scroll.status,"boundary");
  const nested=await slide(110,70,2);
  assert.equal(nested.scroll.target,"nested");
  assert.ok(nested.scroll.dy>0);
  const moved=await slide(320,130,3);
  assert.ok(moved.scroll.dy>0);
  assert.equal(moved.scroll.method,"touch");
  assert.equal((await get(first)).canBack,true);
  assert.equal((await get(first)).canForward,false);
  await slide(220,-500,4);
  assert.equal((await call("tabs")).tabs[0].write,false);
  await b.ui({action:"share",recipient:a,...login,write:true});
  await b.ui({action:"click",...login,x:12,y:14});
  await b.ui({action:"input",...login,text:"fixture"});
  assert.equal((await call("input",{...login,text:"大熊猫"})).status,"user_takeover");
  await b.ui({action:"resume",...login});
  assert.equal((await call("input",{...login,text:"大熊猫"})).status,"confirmed");
  assert.ok((await call("scroll",{...login,delta:200})).delta>0);
  assert.equal((await call("tabs")).tabs[0].write,true);
  assert(!JSON.stringify(await call("snapshot",login)).includes("fixture"));
  await b.ui({action:"resize",...login,width:380,height:280});
  assert.equal((await get(first)).height,280);
  await b.ui({action:"take",...login});
  await b.ui({action:"device",...login,mode:"desktop"});
  assert.equal((await get(first)).width,1280);
  await waitFor(first,s=>s.version!==login.version);
  await b.ui({action:"close",tab:first,version:(await get(first)).version});
  await assert.rejects(call("screenshot",ref));
  assert((await get(second)).title==="demo");
  const last=await get(second);
  await b.ui({action:"share",recipient:a,tab:second,version:last.version,write:true});
  await b.ui({action:"navigate",tab:second,version:last.version,url:"about:blank"});
  await waitFor(second,s=>s?.url==="about:blank"&&s?.version!==last.version);
  assert.equal((await call("tabs")).tabs[0].write,true);
  const slow=await b.ui({action:"open",url:url+"/slow",interactive:true});
  const pending=slow.tabs.find(t=>t.tab===slow.tab);
  assert.equal(pending.loading,true);
  await b.ui({action:"stop",tab:slow.tab,version:pending.version});
  await waitFor(slow.tab,s=>!s.loading&&!s.failed);
  await b.ui({action:"navigate",interactive:true,tab:slow.tab,version:(await get(slow.tab)).version,url});
  await waitFor(slow.tab,s=>s.url===url+"/"&&!s.loading&&!s.failed);
  await b.ui({action:"close",tab:slow.tab,version:(await get(slow.tab)).version});
  const created=await b.ui({action:"open",recipient:a,write:true,all:true,debug:true});
  assert.equal((await call("tabs",{},peer)).tabs[0].tab,created.tab);
  assert.equal((await call("tabs",{},peer)).tabs[0].write,true);
});

test("profile keeps site login across restart and editable touch focuses input",{timeout:105000},async t=>{
  const dir=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"ce-profile-"));
  const server=http.createServer((req,res)=>{
    if(req.url==="/set")res.setHeader("Set-Cookie",["fixture=yes; Max-Age=3600; HttpOnly; Path=/","theme=light; Path=/","sidebarView=; Path=/","sidebarView=inner; Path=/child"]);
    res.setHeader("Content-Type","text/html");
    res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><input style="height:100px"><br><textarea style="height:80px"></textarea><br><button onclick="location.hash=1" style="height:50px;width:120px"><span>Go</span></button><script>'+
      (req.url==="/set"?'localStorage.demo=1;':'')+
      'document.title=localStorage.demo+"-'+(req.headers.cookie?.includes("fixture=yes")?"yes":"no")+'"</script>');
  });
  server.listen(0,"127.0.0.1");await once(server,"listening");
  const b=create({chrome:process.env.CHROME,temporary:dir,profile:()=>path.join(dir,"user")});
  t.after(async()=>{await b.stop();server.closeAllConnections();server.close();fs.rmSync(dir,{recursive:true,maxRetries:8});});
  for(const route of ["/set","/check"]){
    const {tab}=await b.ui({action:"open",url:"http://127.0.0.1:"+server.address().port+route});
    let p;
    for(let n=0;n<100;n++){
      p=(await b.ui({action:"list"})).tabs[0];
      if(p?.title?.startsWith("1-"))break;
      await new Promise(r=>setTimeout(r,60));
    }
    assert.equal(p.title,route==="/set"?"1-no":"1-yes");
    if(route==="/set"){
      const {cookies}=await b.ui({action:"cookies"});
      const pref=cookies.find(c=>c.name==="theme"),session=cookies.find(c=>c.name==="fixture");
      assert(cookies.every(c=>!("value" in c)));
      const get=async c=>(await b.localCookie({action:"cookieDetail",key:c.key})).value;
      const put=async(c,value)=>b.localCookie({action:"editCookie",key:c.key,previous:await get(c),value});
      assert.equal(await get(pref),"light");
      await put(pref,"dark");
      assert.equal(await get(pref),"dark");
      await assert.rejects(b.ui({action:"cookieDetail",key:session.key}));
      await put(session,"updated");
      assert.equal(await get(session),"updated");
      await put(session,"yes");
      const empty=cookies.find(c=>c.name==="sidebarView"&&c.path==="/");
      assert.equal(await get(empty),"");
      await put(empty,"x".repeat(1400));
      assert.equal((await get(empty)).length,1400);
      assert.equal(await get(cookies.find(c=>c.path==="/child")),"inner");
      await assert.rejects(b.localCookie({action:"editCookie",key:empty.key,previous:"",value:"old"}));
      await b.localCookie({action:"removeCookie",key:pref.key,previous:"dark"});
      assert(!(await b.ui({action:"cookies"})).cookies.some(c=>c.name==="theme"));
      const target={tab,version:p.version};
      const selected=await b.ui({action:"pick",...target,x:32,y:40});
      assert.equal(selected.element.tag,"input");
      assert(selected.element.height>=100);
      const multi=await b.ui({action:"pick",...target,x:32,y:140});
      assert.equal(multi.element.tag,"textarea");
      assert.notEqual(multi.element.ref,selected.element.ref);
      const button=await b.ui({action:"pick",...target,x:68,y:214});
      assert.equal(button.element.tag,"button");
      await b.ui({action:"click",...target,x:68,y:214});
      const same=(await b.ui({action:"list"})).tabs[0];
      assert(same.url.endsWith("#1"));assert.equal(same.version,p.version);
      const motion=await b.ui({action:"frame",...target,motion:true});
      assert(motion.image&&motion.mime==="image/jpeg");
    }
    assert.equal((await b.ui({action:"click",tab,version:p.version,x:32,y:40})).editable,true);
    await b.stop();
  }
});
