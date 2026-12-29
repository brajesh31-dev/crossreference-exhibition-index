const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/crossreference-exhibition-index/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"index-bench.html")).status(),200);
  const l=id=>page.locator("#"+id),read=id=>l(id).textContent();
  await l("results").locator("button").first().waitFor();
  const tags=["ink","cut","pencil","arc","grid","stripe","warm","cool","mono"];
  const opening=["ember","lattice","notch","orbit","veil","mosaic","line","gate"];
  const counts=()=>Promise.all(tags.map(t=>read("count-"+t)));
  const ids=()=>l("results").locator("button").evaluateAll(es=>es.map(x=>x.dataset.id));
  const related=()=>l("related").locator("li").evaluateAll(es=>es.map(e=>
    [e.querySelector("button").dataset.id,Number(e.dataset.score),e.querySelector("span").textContent]));
  async function receipt(list,c){
    assert.deepEqual(await ids(),list);
    assert.deepEqual(await counts(),c.map(String));
    assert.equal(await read("total"),list.length+" / 8");
  }
  await receipt(opening,Array(9).fill(4));
  assert.equal(await read("selected-title"),"Ember arc");
  const rel=await related();
  assert.deepEqual(rel.slice(0,2),[
    ["mosaic",3,"3 shared: cut / arc / warm"],["gate",3,"3 shared: ink / cut / arc"]
  ]);
  await l("tag-ink").focus();
  await page.keyboard.press("Space");
  await l("tag-cut").check();
  await l("tag-arc").check();
  await receipt(opening,Array(9).fill(4));
  const apply=page.getByRole("button",{name:"Apply filters"});
  if(width<=390) await apply.tap(); else await apply.click();
  await receipt(["ember","mosaic","gate"],[2,3,2,3,4,3,2,2,0]);
  await l("mode").selectOption("intersection");
  await receipt(["ember","mosaic","gate"],[2,3,2,3,4,3,2,2,0]);
  await apply.click();
  await receipt(["ember","gate"],[2,3,2,2,1,1,1,1,0]);
  assert.equal(await read("history"),"2");
  await l("results").getByRole("button",{name:"Open gate"}).click();
  assert.equal(await read("selected-title"),"Open gate");
  assert.equal(await l("selected-link").getAttribute("href"),"work.html#gate");
  assert.deepEqual((await related())[0],["mosaic",4,"4 shared: cut / arc / grid / cool"]);
  await l("related").getByRole("button",{name:"Mosaic inlet"}).click();
  assert.equal(await read("selected-title"),"Mosaic inlet");
  assert.deepEqual((await related())[0],["gate",4,"4 shared: cut / arc / grid / cool"]);
  assert.deepEqual(await ids(),["ember","gate"]);
  await l("tag-mono").check();
  await apply.click();
  await receipt([],[0,0,1,0,0,0,1,1,0]);
  assert.ok(await l("empty").isVisible());
  assert.equal(await read("selected-title"),"Mosaic inlet");
  await l("undo").click();
  await receipt(["ember","gate"],[2,3,2,2,1,1,1,1,0]);
  assert.equal(await l("tag-mono").isChecked(),false);
  await l("reset").click();
  await receipt(opening,Array(9).fill(4));
  assert.equal(await read("selected-title"),"Ember arc");
  assert.ok(await l("undo").isDisabled());
  await fit(page,width,motion);
  await page.goto(url+"work.html");
  await page.getByRole("link",{name:"Inspect Silent orbit ↗"}).click();
  await page.waitForURL("**/index-bench.html#orbit");
  await l("results").locator("button").first().waitFor();
  await receipt(opening,Array(9).fill(4));
  assert.equal(await read("selected-title"),"Silent orbit");
  assert.equal(await l("selected-link").getAttribute("href"),"work.html#orbit");
  await l("selected-link").click();
  await page.waitForURL("**/work.html#orbit");
  assert.equal(await page.locator("#orbit h2").textContent(),"Silent orbit");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try {
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [1280,768,390,320]) {
      for(const motion of ["reduce","no-preference"]) await journey(browser,url,width,motion);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
