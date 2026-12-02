import {mkdtempSync,writeFileSync,rmSync,copyFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {execFileSync} from "node:child_process";
const npm=process.platform==="win32"?"npm.cmd":"npm";
const cwd=mkdtempSync(join(tmpdir(),"v7-consumer-"));
const pack=JSON.parse(execFileSync(npm,["pack","--json","--pack-destination",cwd],{encoding:"utf8"}))[0];
try{
 writeFileSync(join(cwd,"package.json"),JSON.stringify({name:"v7-consumer-smoke",private:true,type:"module"}));
 execFileSync(npm,["install","--ignore-scripts","--no-audit","--no-fund",resolve(cwd,pack.filename)],{cwd,stdio:"inherit"});
 copyFileSync(new URL("./verify-published-fonts.mjs",import.meta.url),join(cwd,"verify-published-fonts.mjs"));
 writeFileSync(join(cwd,"smoke.mjs"),`import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import * as api from "@becomuna/design-system";
import {verifyPublishedFonts} from "./verify-published-fonts.mjs";
const {Button, Field, Input, ProductShell, ReportChart}=api;
assert.ok(Field && Input && ProductShell && ReportChart);
assert.match(renderToStaticMarkup(createElement(Button,null,"Save")),/type="button"/);
const css=readFileSync(createRequire(import.meta.url).resolve("@becomuna/design-system/styles.css"),"utf8");
assert.ok(css.includes("--primary"));
const fontMetrics=verifyPublishedFonts(css);
assert.ok(fontMetrics.faces>=12,"Published font face coverage regressed below the established baseline");
console.log("Published stylesheet baseline:",JSON.stringify(fontMetrics));
const catalog=JSON.parse(readFileSync(createRequire(import.meta.url).resolve("@becomuna/design-system/catalog.json"),"utf8"));
assert.deepEqual(catalog.exports.filter(entry=>entry.kind==="value").map(entry=>entry.name).sort(),Object.keys(api).sort());
assert.equal(catalog.status,"candidate");
const byName=new Map(catalog.exports.map(entry=>[entry.name,entry]));
for(const name of ["Button","Field","Input","PageFrame","PageHeader","Stack","Grid","QueryState","DirectoryTable","RecordHeader","RecordLayout","ProductShell","ProductIcon","ContentTabs"]){
 assert.ok(api[name],"Missing foundation component: "+name);
 assert.equal(byName.get(name)?.stability,"foundation-candidate",name+" maturity");
}
for(const name of ["DirectoryPage","WorkspaceShell","WorkspaceLinkNavigation","GuidedSetupShell"]){
 assert.ok(api[name],"Missing experimental component: "+name);
 assert.equal(byName.get(name)?.stability,"experimental",name+" maturity");
}
for(const name of ["StudioLayout","RecordMatrix","MasterDetailWorkspace","InstructionalMedia","ActionStateIndicator","SaveAction","ProductContextSwitcher"]){
 assert.ok(api[name],"Missing operational or learning component: "+name);
 assert.equal(byName.get(name)?.stability,name==="ProductContextSwitcher"?"foundation-candidate":"candidate",name+" maturity");
}
for(const name of ["buttonVariants","secondaryActionClassName","reportChartDomain","reportSeriesSlot","reportValueComparison","formatReportValue","reportSeriesColors","useReportPaintPrefix"]){
 assert.ok(!(name in api),"Internal export escaped: "+name);
 assert.ok(!byName.has(name),"Internal name in public catalog: "+name);
}
for(const name of ["DashboardProgress","DashboardTimeline","DashboardPreviewList","DashboardMediaTile"]){
 assert.ok(api[name],"Missing dashboard candidate: "+name);
 assert.equal(byName.get(name)?.stability,"candidate",name+" maturity");
}
assert.ok(catalog.exports.every(entry=>["foundation-candidate","experimental","candidate"].includes(entry.stability)),"Catalog entry lacks a maturity classification");
console.log("Public API acceptance:",JSON.stringify({exports:catalog.exports.length,values:Object.keys(api).length}));
console.log("Installed package: public exports, SSR rendering, compiled stylesheet, fonts and generated runtime catalog verified.");
`);
 execFileSync(process.execPath,["smoke.mjs"],{cwd,stdio:"inherit"});
}finally{rmSync(cwd,{recursive:true,force:true});}
