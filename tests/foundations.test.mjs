import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");
// Verify only explicit semantic color contracts; this is not a source styling scanner.
const palette=Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map(m=>[m[1],m[2]]));
const pairs=[
 ["foreground","background",4.5],["foreground","card",4.5],["muted-foreground","background",4.5],["muted-foreground","muted",4.5],
 ["primary-foreground","primary",4.5],["destructive-foreground","destructive",4.5],["primary","accent",4.5],["input","card",3],["ring","card",3],
 ["selection","selection-surface",4.5],["selection","card",4.5],["selection-foreground","selection",4.5],
 ["success","card",4.5],["warning","card",4.5],["danger","card",4.5],["info","card",4.5],["workspace-accent-ink","background",4.5],
 ["foreground","editorial-surface",4.5],["muted-foreground","editorial-surface",4.5],["primary","editorial-surface",4.5],["ring","editorial-surface",3],
 ["foreground","secondary",4.5],["foreground","accent",4.5],["popover-foreground","popover",4.5],
 ["sidebar-foreground","sidebar",4.5],["sidebar-primary-foreground","sidebar-primary",4.5],["sidebar-primary","sidebar-accent",4.5],
 ["input","background",3],["ring","background",3],
 ["primary-foreground","primary-hover",4.5],["destructive-foreground","destructive-hover",4.5],
 ["action-outline","action-outline-surface",4.5],["action-outline","background",3],
 ["action-outline-hover-foreground","action-outline-hover",4.5],["action-outline-hover-foreground","action-outline-pressed",4.5],
 ["muted-foreground","background",4.5],
 ...["neutral","info","success","warning","danger"].flatMap(t=>[
  ["status-"+t+"-foreground","status-"+t+"-background",4.5],
  ["status-"+t+"-accent","status-"+t+"-background",3]
 ]),
 ...Array.from({length:4},(_,i)=>["report-series-"+(i+1),"card",3])
];
function luminance(hex){
 assert.ok(hex,"Missing color token");
 const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
for(const [a,b,min] of pairs)test(a+" on "+b,()=>{
 const x=luminance(palette[a]),y=luminance(palette[b]);
 const ratio=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);
 assert.ok(ratio>=min,ratio.toFixed(2)+" must be >= "+min);
});
