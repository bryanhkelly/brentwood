import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import { Select } from "../index";
import { GeographicExample } from "./fixtures/geographic-reporting-example";

const meta={title: "07 Product pages/Intelligence/Geographic reporting", id: "07-reference-experiences-geographic-reporting",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const Interactive:Story={render:()=> <GeographicExample/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const table=within(canvas.getByRole("table",{name:"Market coverage exact values"}));
 const selector=canvas.getByRole("combobox",{name:"Delivery geography"});
 await userEvent.click(table.getByRole("button",{name:"Select South example market"}));
 await expect(selector).toHaveValue("south");
 await expect(table.getByRole("button",{name:"Select South example market"})).toHaveAttribute("aria-pressed","true");
 await expect(within(canvas.getByRole("region",{name:"Selected reporting scope"})).getByText(/^0$/)).toBeVisible();
 await userEvent.selectOptions(selector,"unknown");
 await expect(table.getByRole("button",{name:"Select Market not resolved"})).toHaveAttribute("aria-pressed","true");
 await expect(within(canvas.getByRole("region",{name:"Selected reporting scope"})).getByText("Not reported")).toBeVisible();
 await userEvent.click(canvas.getByRole("button",{name:"Clear geography"}));
 await expect(selector).toHaveValue("");
 await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Map measure"}),"gap");
 await expect(within(table.getByRole("row",{name:/South example market/})).getByRole("cell",{name:"−60 pp"})).toBeVisible();
 const scorecard=within(canvas.getByRole("table",{name:"Market opportunity scorecard exact values"}));
 await userEvent.click(scorecard.getByRole("button",{name:"Focus North example market"}));
 await expect(selector).toHaveValue("north");
 await expect(table.getByRole("button",{name:"Select North example market"})).toHaveAttribute("aria-pressed","true");
}};
export const VisualReview:Story={render:()=> <GeographicExample/>};
