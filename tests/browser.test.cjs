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

test("private pipe, two real pages, versioning and user takeover",{timeout:45000},async t=>{
  const dir=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"ce-chrome-"));
  const fixture=http.createServer((req,res)=>{
    res.setHeader("Content-Type","text/html");
    res.end('<html><head><title>demo</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+
      (req.url==="/private"?'<input type="password">':'<button style="width:220px;height:110px" onclick="this.innerText=123">Select</button>')+'</body></html>');
  });
  fixture.listen(0,"127.0.0.1");
  await once(fixture,"listening");
  const url="http://127.0.0.1:"+fixture.address().port;
  let starts=0;
  const b=create({chrome:process.env.CHROME,temporary:dir,observe:()=>starts++,launch:opts=>{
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
  const first=(await b.ui({action:"open",url})).tab;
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
  assert.deepEqual((await call("tabs")).tabs,[]);
  const picked=await b.ui({action:"pick",...coords});
  assert.equal(picked.element.text,"Select");
  await b.ui({action:"share",...ref,recipient:a,write:true,debug:true});
  assert.equal((await call("tabs")).tabs.length,1);
  assert.equal((await call("tabs",{},peer)).tabs.length,0);
  await assert.rejects(call("click",coords,peer));
  assert((await call("debug",ref)).diagnostics.metrics.length);
  await b.ui({action:"share",...ref,recipient:peer});
  await assert.rejects(call("click",coords,peer));
  await assert.rejects(call("debug",ref,peer));
  await call("click",coords);
  await new Promise(resolve=>setTimeout(resolve,150));
  assert.match((await call("snapshot",ref,peer)).content.text,/123/);
  await b.ui({action:"take",...ref});
  await assert.rejects(call("click",coords));
  await b.ui({action:"reload",...ref});
  const newer=await waitFor(first,s=>s?.version!==page.version);
  await assert.rejects(call("snapshot",ref));
  await b.ui({action:"navigate",tab:first,version:newer.version,url:url+"/private"});
  const privatePage=await waitFor(first,s=>s?.url.endsWith("/private")&&s.version!==newer.version);
  await new Promise(resolve=>setTimeout(resolve,100));
  assert.deepEqual((await call("tabs")).tabs,[]);
  await assert.rejects(b.ui({action:"share",recipient:a,tab:first,version:privatePage.version}));
  await b.ui({action:"close",tab:first,version:privatePage.version});
  await assert.rejects(call("screenshot",ref));
  assert((await get(second)).title==="demo");
  const last=await get(second);
  await b.ui({action:"share",recipient:a,tab:second,version:last.version,write:true});
  await b.ui({action:"navigate",tab:second,version:last.version,url:"about:blank"});
  await waitFor(second,s=>s?.url==="about:blank"&&s?.version!==last.version);
  assert.deepEqual((await call("tabs")).tabs,[]);
});
