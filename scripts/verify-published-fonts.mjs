import assert from "node:assert/strict";
import {gzipSync,brotliCompressSync} from "node:zlib";

const required = [
  {family:"DM Sans Variable",style:"normal",weights:[400,600,700]},
  {family:"JetBrains Mono Variable",style:"normal",weights:[400,600,700]},
  {family:"Instrument Serif",style:"normal",weights:[400]},
  {family:"Instrument Serif",style:"italic",weights:[400]},
];

function readProperty(block,name){
  return block.match(new RegExp("(?:^|;)\\s*"+name+"\\s*:\\s*([^;]+)","i"))?.[1].trim().replace(/^['"]|['"]$/g,"");
}
function coversWeight(value,weight){
  const weights=(value??"normal").replace(/\bnormal\b/g,"400").replace(/\bbold\b/g,"700").trim().split(/\s+/).map(Number);
  return weights.every(Number.isFinite) && weight>=weights[0] && weight<=(weights[1]??weights[0]);
}

export function verifyPublishedFonts(css){
  const faces=[...css.matchAll(/@font-face\s*\{([^{}]*)\}/gi)].map(match=>{
    const block=match[1];
    // Inspect data URLs on the face itself, not a global stylesheet substring.
    const embedded=[...block.matchAll(/data:font\/woff2;base64,([A-Za-z0-9+/=]+)/gi)].some(m=>
      Buffer.from(m[1],"base64").subarray(0,4).toString("ascii")==="wOF2");
    return {family:readProperty(block,"font-family"),style:readProperty(block,"font-style")??"normal",
      weight:readProperty(block,"font-weight"),embedded};
  });
  for(const {family,style,weights} of required){
    const matches=faces.filter(face=>face.family===family&&face.style===style);
    assert.ok(matches.length, "Missing font face: "+family+" / "+style);
    assert.ok(matches.every(face=>face.embedded),"Missing embedded WOFF2 data: "+family+" / "+style);
    for(const weight of weights)assert.ok(matches.some(face=>coversWeight(face.weight,weight)),
      "Missing weight "+weight+": "+family+" / "+style);
  }
  const raw=Buffer.from(css,"utf8");
  return {faces:faces.length,cssBytes:raw.length,gzipBytes:gzipSync(raw).length,brotliBytes:brotliCompressSync(raw).length};
}
