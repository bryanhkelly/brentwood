import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {readFile,mkdir,stat,writeFile} from "node:fs/promises";
import {resolve,extname,relative,isAbsolute} from "node:path";
import {chromium} from "playwright";

// Render the actual static Storybook build, not an independently styled fixture.
const root=resolve("storybook-static");
const out=resolve("artifacts/foundation-visual-review");
await mkdir(out,{recursive:true});
const index=JSON.parse(await readFile(resolve(root,"index.json"),"utf8"));
const cases=[
 {id:"record",file:"record-layout.stories.tsx",story:"applicant-record",ready:{role:"heading",level:1}},
 {id:"confirmation",file:"action-dialog.stories.tsx",story:"pending-cannot-dismiss",ready:{role:"dialog",name:"Revoke preview"}},
 {id:"typography",file:"typography.stories.tsx",story:"type-roles",ready:{role:"heading",name:"Page title"}},
 {id:"feedback",file:"feedback.stories.tsx",story:"default-and-empty",ready:{role:"status",text:"Loading…"}},
 {id:"collection",file:"administrative-collection.stories.tsx",story:"interactive",ready:{role:"main",name:"People directory"}},
 {id:"dashboard",file:"executive-dashboard.stories.tsx",story:"interactive",ready:{role:"main",name:"Community learning overview"}},
];
const widths=[[320,640],[390,844],[768,1024],[1280,800],[1440,900]];
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".woff2":"font/woff2",".woff":"font/woff",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".ico":"image/x-icon"};
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  const file=resolve(root,"."+pathname);
  const rel=relative(root,file);
  if(rel===".."||rel.startsWith("../")||rel.startsWith("..\\")||isAbsolute(rel)){res.writeHead(403).end();return;}
  if(!(await stat(file)).isFile()){res.writeHead(404).end();return;}
  res.setHeader("Content-Type",mime[extname(file)]??"application/octet-stream");
  createReadStream(file).pipe(res);
 }catch{res.writeHead(404).end();}
});
await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
let browser;
const results=[];
try{
 browser=await chromium.launch({headless:true});
 const origin="http://127.0.0.1:"+server.address().port;
 for(const item of cases){
  const entry=Object.values(index.entries).find(e=>e.type==="story"&&e.importPath?.endsWith("/"+item.file)&&e.id.endsWith("--"+item.story));
  if(!entry)throw Error("Missing existing Storybook story: "+item.file+" / "+item.story);
  for(const [width,height] of widths){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:"reduce"});
   const errors=[];
   page.on("pageerror",error=>errors.push(error.message));
   try{
    await page.goto(origin+"/iframe.html?id="+encodeURIComponent(entry.id)+"&viewMode=story",{waitUntil:"load"});
    const {role,text,...options}=item.ready;
    let target=page.getByRole(role,options);
    if(text)target=target.filter({hasText:text});
    await target.waitFor({state:"visible",timeout:30000});
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    if(item.id==="confirmation"){
      await page.locator('dialog[aria-label="Sharing"][data-v7-modal-covered]').waitFor({state:"hidden"});
      const covered=page.locator('dialog[aria-label="Sharing"][data-v7-modal-covered][open]');
      if(await covered.count()!==1)throw Error("Expected mounted covered parent dialog");
    }
    const metrics=await page.evaluate(()=>({
      viewportWidth:innerWidth,documentWidth:document.documentElement.scrollWidth,
      overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)
    }));
    const filename=item.id+"-"+width+".png";
    await page.screenshot({path:resolve(out,filename),fullPage:true,animations:"disabled"});
    results.push({story:entry.id,filename,width,height,...metrics,errors});
    console.log(filename,JSON.stringify(metrics));
   }finally{await page.close();}
  }
 }
}finally{
 await browser?.close();
 await new Promise(resolve=>server.close(resolve));
 await writeFile(resolve(out,"results.json"),JSON.stringify(results,null,2)+"\n");
}
if(results.some(r=>r.errors.length))throw Error("Runtime errors during visual review; see results.json");
console.log("Captured "+results.length+" review screenshots. Visual approval is manual.");
