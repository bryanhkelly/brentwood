export function truncateReportLabel(label:string,maxChars:number){
  const chars=Array.from(label);
  return chars.length<=maxChars?label:chars.slice(0,Math.max(1,maxChars-1)).join("")+"…";
}
/** Plot responds to its measured container, not the browser viewport. */
export function reportChartLayout(containerWidth:number){
  const width=Number.isFinite(containerWidth)&&containerWidth>0?containerWidth:320;
  const categoryWidth=Math.max(64,Math.min(180,Math.floor(width*0.36)));
  return {
    categoryWidth,categoryLabelChars:Math.max(6,Math.floor((categoryWidth-12)/7)),
    trendLabelChars:Math.max(6,Math.min(20,Math.floor(width/5/7))),
    numberWidth:width<400?54:72,tickCount:width<340?3:width<550?4:6,
  };
}
