import {mkdtempSync,writeFileSync,rmSync,copyFileSync,readFileSync,readdirSync,mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {execFileSync} from "node:child_process";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {extname,relative,isAbsolute} from "node:path";
import {chromium} from "playwright";
import {chromiumLaunchOptions} from "./browser-launch.mjs";
const npm=process.platform==="win32"?"npm.cmd":"npm";
const npmExecPath=process.env.npm_execpath;
const execNpm=(args,options={})=>{
 if(process.platform==="win32"&&npmExecPath){
  return execFileSync(process.execPath,[npmExecPath,...args],options);
 }
 return execFileSync(npm,args,options);
};
const repoRoot=fileURLToPath(new URL("../",import.meta.url));
const devDependencies=JSON.parse(readFileSync(join(repoRoot,"package.json"),"utf8")).devDependencies;
const evidence=resolve(repoRoot,"artifacts/consumer-package");
rmSync(evidence,{recursive:true,force:true});
const cwd=mkdtempSync(join(tmpdir(),"v7-consumer-"));
const pack=JSON.parse(execNpm(["pack","--json","--pack-destination",cwd],{encoding:"utf8"}))[0];
try{
 writeFileSync(join(cwd,"package.json"),JSON.stringify({name:"v7-consumer-smoke",private:true,type:"module"}));
 execNpm(["install","--ignore-scripts","--no-audit","--no-fund",resolve(cwd,pack.filename),"@types/react@"+devDependencies["@types/react"],"@types/react-dom@"+devDependencies["@types/react-dom"]],{cwd,stdio:"inherit"});
 copyFileSync(new URL("./verify-published-fonts.mjs",import.meta.url),join(cwd,"verify-published-fonts.mjs"));
 copyFileSync(new URL("./public-api-freeze.mjs",import.meta.url),join(cwd,"public-api-freeze.mjs"));
 copyFileSync(new URL("./component-names.mjs",import.meta.url),join(cwd,"component-names.mjs"));
 writeFileSync(join(cwd,"smoke.mjs"),`import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import * as api from "@becomuna/brentwood";
import {verifyPublishedFonts} from "./verify-published-fonts.mjs";
import {
 ANALYTICS_TYPE_BASELINE,ANALYTICS_VALUE_BASELINE,EXPERIMENTAL_VALUES,FORBIDDEN_EXPORTS,
 CORE_CANDIDATE_VALUES,FOUNDATION_CANDIDATE_VALUES,FROZEN_FOUNDATION_TYPES,FROZEN_FOUNDATION_VALUES,
 OPERATIONAL_CANDIDATE_VALUES,isAnalyticsExport,
} from "./public-api-freeze.mjs";
import {LEGACY_NAMES} from "./component-names.mjs";
const pagesApi=await import("@becomuna/brentwood/pages");
const published=(name)=>api[name]??pagesApi[name];
const {Button, Field, Input, ProductShell, ReportChart, ReportDocumentView, StatCard}=api;
assert.ok(Field && Input && ProductShell && ReportChart && ReportDocumentView && StatCard);
assert.match(renderToStaticMarkup(createElement(Button,null,"Save")),/type="button"/);
assert.match(renderToStaticMarkup(createElement(StatCard,{label:"Learners",value:"12"})),/Learners/);
const report={version:1,id:"smoke-report",revision:"r1",title:"Installed report",scope:"Example",period:"Example period",asOf:"2026-11-30",blocks:[{id:"note",kind:"note",text:"Installed report evidence"}]};
assert.match(renderToStaticMarkup(createElement(ReportDocumentView,{report,presentation:"print"})),/Installed report evidence/);
assert.match(renderToStaticMarkup(createElement(ReportDocumentView,{report:{...report,blocks:[...report.blocks,...report.blocks]}})),/Unsupported or invalid report definition/);
const stylesheetPath=createRequire(import.meta.url).resolve("@becomuna/brentwood/styles.css");
const css=readFileSync(stylesheetPath,"utf8");
assert.ok(css.includes("--primary"));
assert.ok(/data-theme=("?)dark\\1\\]/.test(css),"Published stylesheet lacks the dark theme");
const loadPackaged=url=>{try{return readFileSync(new URL(url,"file://"+stylesheetPath));}catch{return undefined;}};
const imageUrls=[...css.matchAll(/url\\(["']?(\\.\\/assets\\/[^)"']+\\.(?:jpg|png|webp|avif|gif))["']?\\)/g)].map(match=>match[1]);
assert.ok(imageUrls.length,"Published dashboard wallpaper must be a separate packaged asset");
for(const url of imageUrls)assert.ok(loadPackaged(url)?.length,"Missing stylesheet asset: "+url);
assert.ok(!/data:image\\/(?:jpeg|png|webp|avif|gif);base64,[A-Za-z0-9+/=]{5464}/i.test(css),"Large raster asset remains in stylesheet");
const fontMetrics=verifyPublishedFonts(css,{load:loadPackaged});
// Fonts ship as separate files; the render-blocking stylesheet must stay small.
assert.ok(fontMetrics.gzipBytes<40000,"Published stylesheet exceeds its 40 kB gzip budget: "+fontMetrics.gzipBytes);
assert.ok(fontMetrics.faces>=12,"Published font face coverage regressed below the established baseline");
console.log("Published stylesheet baseline:",JSON.stringify(fontMetrics));
const tokens=JSON.parse(readFileSync(createRequire(import.meta.url).resolve("@becomuna/brentwood/tokens.json"),"utf8"));
assert.equal(tokens.color.primary.$type,"color");
assert.ok(tokens.color.background.$extensions["com.becomuna.brentwood"].modes.dark,"Token export lacks dark mode values");
const catalog=JSON.parse(readFileSync(createRequire(import.meta.url).resolve("@becomuna/brentwood/catalog.json"),"utf8"));
assert.deepEqual(catalog.exports.filter(entry=>entry.kind==="value").map(entry=>entry.name).sort(),[...new Set([...Object.keys(api),...Object.keys(pagesApi)])].sort());
assert.equal(catalog.status,"candidate");
// Each published entry point exports exactly its catalog members. The four layers partition the root aggregate; pages is a separate entry.
const layerApis=Object.fromEntries(await Promise.all(["core","patterns","pages","domain","analytics"].map(async name=>["@becomuna/brentwood/"+name,await import("@becomuna/brentwood/"+name)])));
for(const entry of catalog.exports.filter(entry=>entry.kind==="value")){
 const owner=layerApis[entry.entryPoint];
 assert.equal(owner?.[entry.name],published(entry.name),entry.name+" must be exported by "+entry.entryPoint);
 if(entry.entryPoint==="@becomuna/brentwood/pages")assert.equal(api[entry.name],undefined,entry.name+" must not ship on the root aggregate");
 else assert.equal(api[entry.name],owner[entry.name],entry.name+" must remain on the root aggregate");
}
assert.equal(["core","patterns","domain","analytics"].reduce((sum,name)=>sum+Object.keys(layerApis["@becomuna/brentwood/"+name]).length,0),Object.keys(api).length,"Layer entry points must partition the aggregate");
assert.equal(Object.keys(layerApis["@becomuna/brentwood/pages"]).length,catalog.exports.filter(entry=>entry.kind==="value"&&entry.entryPoint==="@becomuna/brentwood/pages").length,"Pages entry must export exactly its catalog members");
const byName=new Map(catalog.exports.map(entry=>[entry.name,entry]));
for(const [legacy,canonical] of Object.entries(LEGACY_NAMES)){
 const old=byName.get(legacy),next=byName.get(canonical);
 assert.ok(next&&!next.deprecated,"Invalid canonical catalog target: "+legacy);
 // Catalog generation requires an approved break when a migration name has no installed alias.
 if(old){
  assert.ok(old.deprecated&&old.canonicalName===canonical&&old.kind===next.kind,"Invalid alias catalog entry: "+legacy);
  if(old.kind==="value")assert.equal(published(legacy),published(canonical),"Alias must reference the same implementation: "+legacy);
 }
}
for(const name of ["ReportDocumentView","ReportDocument","ReportDocumentBlock"]){
 assert.ok(byName.has(name)&&isAnalyticsExport(byName.get(name)),"Missing analytics document export: "+name);
}
const frozenValues=catalog.exports.filter(entry=>entry.kind==="value"&&!isAnalyticsExport(entry)).map(entry=>entry.name).sort();
const frozenTypes=catalog.exports.filter(entry=>entry.kind==="type"&&!isAnalyticsExport(entry)).map(entry=>entry.name).sort();
const analyticsValues=catalog.exports.filter(entry=>entry.kind==="value"&&isAnalyticsExport(entry)).map(entry=>entry.name).sort();
const analyticsTypes=catalog.exports.filter(entry=>entry.kind==="type"&&isAnalyticsExport(entry)).map(entry=>entry.name).sort();
assert.deepEqual(frozenValues,FROZEN_FOUNDATION_VALUES,"Frozen non-reporting value exports changed; update scripts/public-api-freeze.mjs intentionally");
assert.deepEqual(frozenTypes,FROZEN_FOUNDATION_TYPES,"Frozen non-reporting type exports changed; update scripts/public-api-freeze.mjs intentionally");
for(const name of ANALYTICS_VALUE_BASELINE){
 assert.ok(published(name),"Missing analytics baseline value: "+name);
 assert.ok(analyticsValues.includes(name),"Analytics baseline value not classified as analytics-owned: "+name);
}
for(const name of ANALYTICS_TYPE_BASELINE){
 assert.ok(byName.has(name),"Missing analytics baseline type: "+name);
 assert.ok(analyticsTypes.includes(name),"Analytics baseline type not classified as analytics-owned: "+name);
}
for(const name of FOUNDATION_CANDIDATE_VALUES){
 assert.ok(published(name),"Missing foundation component: "+name);
 assert.equal(byName.get(name)?.stability,"foundation-candidate",name+" maturity");
}
for(const name of EXPERIMENTAL_VALUES){
 assert.ok(published(name),"Missing experimental component: "+name);
 assert.equal(byName.get(name)?.stability,"experimental",name+" maturity");
}
for(const name of CORE_CANDIDATE_VALUES){
 assert.ok(published(name),"Missing core component: "+name);
 assert.equal(byName.get(name)?.stability,"candidate",name+" maturity");
 assert.equal(byName.get(name)?.layer,"core",name+" layer");
}
for(const name of OPERATIONAL_CANDIDATE_VALUES){
 assert.ok(published(name),"Missing operational or learning component: "+name);
 assert.equal(byName.get(name)?.stability,"candidate",name+" maturity");
}
for(const name of FORBIDDEN_EXPORTS){
 assert.ok(!(name in api)&&!(name in pagesApi),"Internal export escaped: "+name);
 assert.ok(!byName.has(name),"Internal name in public catalog: "+name);
}
for(const name of ["DashboardProgress","AgendaList","DashboardPreviewList","DashboardMediaTile"]){
 assert.ok(published(name),"Missing dashboard candidate: "+name);
 assert.equal(byName.get(name)?.stability,"candidate",name+" maturity");
}
assert.ok(catalog.exports.every(entry=>["foundation-candidate","experimental","candidate"].includes(entry.stability)),"Catalog entry lacks a maturity classification");
assert.ok(catalog.exports.every(entry=>["core","pattern","domain","analytics"].includes(entry.layer)),"Catalog entry lacks a layer classification");
assert.ok(catalog.exports.filter(entry=>isAnalyticsExport(entry)).every(entry=>entry.layer==="analytics"),"Analytics export classified outside the analytics layer");
console.log("Public API acceptance:",JSON.stringify({
 exports:catalog.exports.length,values:Object.keys(api).length,pageValues:Object.keys(pagesApi).length,
 frozenValues:frozenValues.length,frozenTypes:frozenTypes.length,
 analyticsValues:analyticsValues.length,analyticsTypes:analyticsTypes.length,
}));
console.log("Installed package: public exports, SSR rendering, compiled stylesheet, fonts and generated runtime catalog verified.");
`);
 execFileSync(process.execPath,["smoke.mjs"],{cwd,stdio:"inherit"});
 // Verify declarations and a production bundle from public package imports only.
 copyFileSync(new URL("./consumer-example.tsx",import.meta.url),join(cwd,"main.tsx"));
 writeFileSync(join(cwd,"tsconfig.json"),JSON.stringify({compilerOptions:{target:"ES2022",lib:["ES2022","DOM","DOM.Iterable"],module:"ESNext",moduleResolution:"Bundler",jsx:"react-jsx",strict:true,noEmit:true,skipLibCheck:true,noUncheckedIndexedAccess:true},include:["main.tsx"]}));
 writeFileSync(join(cwd,"index.html"),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Brentwood consumer</title></head><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>');
 execFileSync(process.execPath,[join(repoRoot,"node_modules/typescript/bin/tsc"),"-p","tsconfig.json"],{cwd,stdio:"inherit"});
 execFileSync(process.execPath,[join(repoRoot,"node_modules/vite/bin/vite.js"),"build"],{cwd,stdio:"inherit"});
 const assets=readdirSync(join(cwd,"dist/assets"));
 if(!assets.some(name=>name.endsWith(".js"))||!assets.some(name=>name.endsWith(".css")&&readFileSync(join(cwd,"dist/assets",name),"utf8").includes("--primary")))throw Error("Installed consumer build did not emit product JavaScript and compiled CSS");
 console.log("Installed typed consumer: controlled shell, context, records, draft editing and production bundling verified.");
 // Serve the actual consumer production bundle, not Storybook or source aliases.
 const root=resolve(cwd,"dist");
 const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".woff2":"font/woff2",".woff":"font/woff",".ttf":"font/ttf",".svg":"image/svg+xml"};
 const server=createServer(async(req,res)=>{
  try{
   const pathname=decodeURIComponent(new URL(req.url??"/","http://localhost").pathname);
   let file=resolve(root,"."+pathname),rel=relative(root,file);
   if(rel.startsWith("..")||isAbsolute(rel)){res.writeHead(403).end();return;}
   if(!extname(pathname))file=resolve(root,"index.html");
   if(!(await stat(file)).isFile()){res.writeHead(404).end();return;}
   res.writeHead(200,{"Content-Type":mime[extname(file)]??"application/octet-stream"}).end(await readFile(file));
  }catch{res.writeHead(404).end();}
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 let browser;
 try{
  browser=await chromium.launch(chromiumLaunchOptions());
  const origin="http://127.0.0.1:"+server.address().port;
  for(const width of [320,1280]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce",hasTouch:width===320});
   const errors=[];
   page.on("pageerror",error=>errors.push(error.message));
   try{
    await page.goto(origin+"/programs");
    const main=page.getByRole("main",{name:"Program administration"});
    await main.waitFor();
    await page.getByRole("link",{name:"Skip to content"}).focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(()=>document.activeElement===document.querySelector("main"));
    const help=page.getByRole("button",{name:"Help: Program administration"});
    if(width===320)await help.tap();else await help.click();
    await page.getByRole("dialog",{name:"Program administration"}).waitFor({state:"visible"});
    await page.keyboard.press("Escape");
    await page.getByRole("dialog",{name:"Program administration"}).waitFor({state:"hidden"});
    if(!await help.evaluate(el=>el.ownerDocument.activeElement===el))throw Error("Help did not restore focus");
    const edit=page.getByRole("button",{name:"Edit Digital skills"});
    await edit.focus();await page.keyboard.press("Enter");
    const dialog=page.getByRole("dialog",{name:"Edit program"});
    await dialog.waitFor();
    const input=dialog.getByRole("textbox",{name:/Program name/});
    await input.fill("");if(await dialog.getByRole("button",{name:"Save changes"}).isEnabled())throw Error("Empty record can be saved");
    await input.fill("Digital literacy");
    await dialog.getByRole("button",{name:"Save changes"}).click();
    await dialog.waitFor({state:"hidden"});
    await page.getByRole("status").filter({hasText:"Example program saved."}).waitFor();
    await page.getByRole("rowheader",{name:"Digital literacy",exact:true}).waitFor();
    await page.getByRole("button",{name:"Edit Digital literacy"}).click();
    await dialog.waitFor();await page.keyboard.press("Escape");
    await dialog.waitFor({state:"hidden"});
    await page.waitForFunction(()=>document.activeElement?.textContent==="Edit Digital literacy");
    await page.getByRole("button",{name:/Switch site: North site/}).click();
    await page.getByRole("dialog",{name:"Switch site"}).getByRole("button",{name:"West site"}).click();
    await page.getByRole("rowheader",{name:"Career exploration",exact:true}).waitFor();
    if(await page.getByRole("rowheader",{name:"Digital literacy",exact:true}).count())throw Error("Prior-site record remains visible");
    if(width<1024)await page.getByRole("button",{name:"Open navigation"}).click();
    await page.getByRole("link",{name:"Schedule",exact:true}).click();
    await page.getByRole("main",{name:"Schedule"}).waitFor();
    await page.waitForURL("**/schedule");
    await page.waitForFunction(()=>document.activeElement===document.querySelector("main")&&document.querySelectorAll("main").length===1&&document.querySelectorAll("h1").length===1);
    await page.goBack();
    await main.waitFor();
    await page.waitForFunction(()=>document.activeElement===document.querySelector("main")&&document.querySelectorAll("main").length===1&&document.querySelectorAll("h1").length===1);
    await page.getByRole("rowheader",{name:"Career exploration",exact:true}).waitFor();
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    if(overflow>1||errors.length)throw Error("Consumer browser defects at "+width+": "+JSON.stringify({overflow,errors}));
    // Browser CSS text-resize probe; not a claim of native browser zoom equivalence.
    await page.evaluate(()=>document.documentElement.style.fontSize="200%");
    await main.waitFor();
    const resized=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,fontSize:getComputedStyle(document.documentElement).fontSize}));
    if(resized.overflow>1)throw Error("Consumer text-resize overflow at "+width+": "+JSON.stringify(resized));
    console.log("Installed consumer browser verified at "+width+"px: keyboard, edit, Escape/focus return, scope change, native history, text resize and contained layout.");
   }finally{await page.close();}
  }
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
 // Preserve precisely the tarball installed and exercised above, not a second pack.
 const tarball=resolve(cwd,pack.filename);
 const bytes=readFileSync(tarball);
 const integrity="sha512-"+createHash("sha512").update(bytes).digest("base64");
 if(integrity!==pack.integrity)throw Error("Tested package integrity does not match npm pack");
 const revision=execFileSync("git",["rev-parse","HEAD"],{cwd:repoRoot,encoding:"utf8"}).trim();
 const sourceClean=execFileSync("git",["status","--porcelain","--untracked-files=no"],{cwd:repoRoot,encoding:"utf8"}).trim()==="";
 const expected=(process.env.PROVENANCE_REVISION||process.env.GITHUB_SHA||"").trim();
 if(process.env.GITHUB_ACTIONS==="true"&&(!sourceClean||revision!==expected))throw Error("Package provenance requires the exact clean CI checkout of "+expected+" (HEAD "+revision+")");
 mkdirSync(evidence,{recursive:true});
 copyFileSync(tarball,join(evidence,pack.filename));
 writeFileSync(join(evidence,"SHA256SUMS"),createHash("sha256").update(bytes).digest("hex")+"  "+pack.filename+"\n");
 writeFileSync(join(evidence,"provenance.json"),JSON.stringify({name:pack.name,version:pack.version,filename:pack.filename,integrity,sha256:createHash("sha256").update(bytes).digest("hex"),sourceRevision:revision,sourceClean,node:process.version,ciRunId:process.env.GITHUB_RUN_ID??null,ciRunAttempt:process.env.GITHUB_RUN_ATTEMPT??null,verification:"installed package, typed production consumer and browser workflow at 320/1280"},null,2)+"\n");
 console.log("Retained verified consumer tarball and commit/checksum provenance: "+pack.filename);
}finally{rmSync(cwd,{recursive:true,force:true});}
