import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ExecutiveDashboard } from "./fixtures/executive-dashboard-example";

const meta={id:"09-reference-experiences-executive-dashboard", title: "07 Product pages/Intelligence/Executive dashboard",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const Interactive:Story={render:()=> <ExecutiveDashboard/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getAllByRole("main")).toHaveLength(1);
  await expect(canvas.getByRole("main")).toHaveAccessibleName("Community learning overview");
  await expect(canvas.getAllByRole("heading",{level:1})).toHaveLength(1);
  await expect(canvas.getAllByText("12,480",{exact:true})[0]!).toBeVisible();
  await expect(canvas.getByText("+6 pp")).toBeVisible();
  await expect(canvas.getByText("+15.6%")).toBeVisible();
  await expect(canvas.getByText("Previously 10,800 · Change +1,680")).toBeVisible();
  await expect(canvas.getByText("7 pp below target")).toBeVisible();
  await expect(canvas.getByText("Target: 85%")).toBeVisible();
  await expect(canvas.getByText("92% of target")).toBeVisible();
  await expect(canvas.getByRole("img",{name:"Monthly participation: Sep 9,800; Oct 11,200; Nov 12,480"})).toBeVisible();
  await expect(canvas.getByRole("list",{name:"Trend series"})).toBeVisible();
  await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Reporting period"}),"prior");
  await expect(canvas.queryByRole("list",{name:"Trend series"})).not.toBeInTheDocument();
  await expect(canvas.queryByText("+6 pp",{exact:true})).not.toBeInTheDocument();
  await expect(canvas.getByText("85% of target")).toBeVisible();
  await expect(canvas.getByText("13 pp below target")).toBeVisible();
  await expect(canvas.queryByText("Previously 10,800 · Change +1,680")).not.toBeInTheDocument();
  await userEvent.click(canvas.getByText("View exact values for Learner participation"));
  await expect(canvas.getAllByText("10,800",{exact:true})[0]!).toBeVisible();
  await expect(canvas.getByRole("table",{name:"Learner participation exact values"})).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Reporting notifications"}));
  await expect(canvas.getByText("No new reporting notifications.")).toBeVisible();
  const skip = canvas.getByRole("link",{name:"Skip to content"});
  skip.focus();
  await expect(skip).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect(canvas.getByRole("main")).toHaveFocus();
  const mobileTrigger=canvas.queryByRole("button",{name:"Open navigation"});
  if(mobileTrigger){
    await userEvent.click(mobileTrigger);
    const nav=within(canvas.getByRole("dialog",{name:"Product navigation"}));
    await expect(nav.getByRole("link",{name:"Reporting"})).toHaveAttribute("aria-current","page");
    await userEvent.keyboard("{Escape}");
    await expect(mobileTrigger).toHaveFocus();
  }else{
    await userEvent.click(canvas.getByRole("button",{name:"Collapse navigation"}));
    await expect(canvas.getByRole("link",{name:"Reporting"})).toHaveAttribute("aria-current","page");
    await expect(canvas.getByRole("button",{name:"Expand navigation"})).toHaveAttribute("aria-expanded","false");
    await userEvent.click(canvas.getByRole("button",{name:"Expand navigation"}));
  }
}};

/** The same reference, without scripted mutations during visual review. */
export const VisualReview:Story={render:()=> <ExecutiveDashboard/>};
