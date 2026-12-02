import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {execFileSync} from "node:child_process";
const npm=process.platform==="win32"?"npm.cmd":"npm";
const cwd=mkdtempSync(join(tmpdir(),"v7-consumer-"));
const pack=JSON.parse(execFileSync(npm,["pack","--json","--pack-destination",cwd],{encoding:"utf8"}))[0];
try{
 writeFileSync(join(cwd,"package.json"),JSON.stringify({name:"v7-consumer-smoke",private:true,type:"module"}));
 execFileSync(npm,["install","--ignore-scripts","--no-audit","--no-fund",resolve(cwd,pack.filename)],{cwd,stdio:"inherit"});
 writeFileSync(join(cwd,"smoke.mjs"),`import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {Button, Field, Input, ProductShell, ReportChart} from "@becomuna/design-system";
assert.ok(Field && Input && ProductShell && ReportChart);
assert.match(renderToStaticMarkup(createElement(Button,null,"Save")),/type="button"/);
const css=readFileSync(createRequire(import.meta.url).resolve("@becomuna/design-system/styles.css"),"utf8");
assert.ok(css.includes("--primary"));
assert.ok(css.includes("@font-face"));
console.log("Installed package: public exports, SSR rendering, compiled stylesheet and fonts verified.");
`);
 execFileSync(process.execPath,["smoke.mjs"],{cwd,stdio:"inherit"});
}finally{rmSync(cwd,{recursive:true,force:true});}
