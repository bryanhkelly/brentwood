/** V6.1 analytical series tokens. The theme owns color, not Recharts or a feature. */
export const reportSeriesColors=["var(--report-series-1)","var(--report-series-2)","var(--report-series-3)","var(--report-series-4)"] as const;
export const reportSeriesPatterns=["solid","diagonal","dots","crosshatch"] as const;
export const reportPlotStyle={
  axisFontSize:"12px",axisFontFamily:"var(--font-sans)",lineWidth:2,pointRadius:3,barHeight:24,
  rowHeight:40,minimumHeight:200,trendHeight:240,distributionHeight:224,
  gridStroke:"var(--report-grid)",separator:"var(--report-separator)",axisInk:"var(--report-axis)",
  hover:"var(--report-hover)",
} as const;

/** Reference marks describe analytical context, never severity. */
export const reportReferenceStyle={
  target:{stroke:"var(--report-axis)",dash:"7 4"},
  benchmark:{stroke:"var(--report-series-3)",dash:"2 4"}
} as const;

/** Numbered period annotations are contextual, not another measure series. */
export const reportMilestoneStyle={stroke:"var(--report-axis)",dash:"3 3"} as const;

/** Fixed ordinal intensity steps, derived from analytical rather than status tokens.
 * The owner supplies quantitative bounds; filtering never recomputes them. */
const tint=(series:number,strength:number)=>`color-mix(in srgb, var(--report-series-${series}) ${strength}%, var(--card))`;
export const reportSequentialColors=[tint(1,0),tint(1,25),tint(1,50),tint(1,75),tint(1,100)] as const;
export const reportDivergingColors=[tint(3,100),tint(3,45),tint(1,0),tint(4,45),tint(4,100)] as const;
