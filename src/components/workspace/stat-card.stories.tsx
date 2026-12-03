import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,within} from "storybook/test";
import {Grid,Stack,StatCard,Typography} from "../../index";
const meta={title:"04 Composites/Metric presentation",parameters:{layout:"padded"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const MetricVariants:Story={
  render:()=> <Stack gap="section">
    <Typography as="h1" variant="page">Metric presentation</Typography>
    <Grid columns={2} gap="relaxed">
      <StatCard label="Active learners" value="12,480" emphasis="hero" comparison={{label:"+1,680 vs prior quarter"}}
        trend={{label:"Monthly learners",points:[{label:"September",value:9800},{label:"October",value:11200},{label:"November",value:12480}]}}/>
      <StatCard label="Completion rate" value="78%" target={{current:78,value:85,format:"percent"}} hint="Selected cohort"/>
      <StatCard surface="plain" label="Participants reached" value="120" target={{current:120,value:100}}/>
      <StatCard surface="plain" label="Evidence coverage" value="Unavailable" target={{current:null,value:100,format:"percent"}}
        trend={{label:"Coverage",format:"percent",points:[{label:"September",value:90},{label:"October",value:null},{label:"November",value:95}]}}/>
    </Grid>
  </Stack>,
  play:async({canvasElement})=>{
    const canvas=within(canvasElement);
    await expect(canvas.getByRole("img",{name:"Monthly learners: September 9,800; October 11,200; November 12,480"})).toBeVisible();
    await expect(canvas.getByText("92% of target")).toBeVisible();
    await expect(canvas.getByText("120% of target")).toBeVisible();
    const partial=canvas.getByRole("img",{name:"Coverage: September 90%; October Unavailable; November 95%"});
    await expect(partial).toBeVisible();
    await expect(partial.querySelectorAll("polyline")).toHaveLength(0);
    await expect(partial.querySelectorAll("circle")).toHaveLength(2);
    await expect(canvas.getByText("Coverage · 2 of 3 observations available")).toBeVisible();
    await expect(canvas.getByText("Target comparison unavailable")).toBeVisible();
    const view=canvasElement.ownerDocument.defaultView!;
    await expect(parseFloat(view.getComputedStyle(canvas.getByText("12,480")).fontSize)).toBeGreaterThan(parseFloat(view.getComputedStyle(canvas.getByText("78%")).fontSize));
  }
};

export const SharedScaleTrends:Story={
  render:()=> <Stack gap="section">
    <Typography as="h1" variant="page">Comparable metric trends</Typography>
    <Grid columns={2}>
      <StatCard label="West" value="82%" trend={{label:"West completion",format:"percent",domain:[0,100],points:[{label:"October",value:80},{label:"November",value:82}]}}/>
      <StatCard label="South" value="82%" trend={{label:"South completion",format:"percent",domain:[0,100],points:[{label:"October",value:50},{label:"November",value:82}]}}/>
      <StatCard label="Invalid comparison scale" value="82%" trend={{label:"Invalid",format:"percent",domain:[0,50],points:[{label:"October",value:80},{label:"November",value:82}]}}/>
    </Grid>
  </Stack>,
  play:async({canvasElement})=>{
    const canvas=within(canvasElement);
    const west=canvas.getByRole("img",{name:/^West completion:.*Shared scale: 0% to 100%/});
    const south=canvas.getByRole("img",{name:/^South completion:.*Shared scale: 0% to 100%/});
    const points=(svg:HTMLElement)=>svg.querySelector("polyline")!.getAttribute("points")!.split(" ");
    await expect(points(west)[1]).toBe(points(south)[1]);
    await expect(points(west)[0]).not.toBe(points(south)[0]);
    await expect(canvas.getByText("Trend unavailable")).toBeVisible();
  }
};

export const BulletScorecard:Story={
  render:()=> <Stack gap="section">
    <Typography as="h1" variant="page">Performance scorecard</Typography>
    <Grid columns={2} gap="relaxed">
      <StatCard label="West completion" value="78%" target={{current:78,value:85,format:"percent",bullet:{maximum:100,benchmark:70}}}/>
      <StatCard label="South completion" value="94%" target={{current:94,value:85,format:"percent",bullet:{maximum:100,benchmark:70}}}/>
      <StatCard label="East completion" value="Unavailable" target={{current:null,value:85,format:"percent",bullet:{maximum:100}}}/>
      <StatCard label="Invalid scale" value="94%" target={{current:94,value:85,format:"percent",bullet:{maximum:90}}}/>
    </Grid>
  </Stack>,
  play:async({canvasElement})=>{
    const canvas=within(canvasElement);
    const bullets=canvasElement.querySelectorAll("[data-metric-target=bullet]");
    await expect(bullets).toHaveLength(3);
    await expect((bullets[0]!.querySelector("[data-bullet-actual]") as HTMLElement).style.width).toBe("78%");
    await expect((bullets[1]!.querySelector("[data-bullet-actual]") as HTMLElement).style.width).toBe("94%");
    await expect((bullets[0]!.querySelector("[data-bullet-target]") as HTMLElement).style.left).toBe("85%");
    await expect(bullets[2]!.querySelector("[data-bullet-actual]")).toBeNull();
    await expect(canvas.getByText("Target comparison unavailable")).toBeVisible();
    await expect(canvas.getByText("111% of target")).toBeVisible();
  }
};
