import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {Button,CopyLinkButton,QRCodePanel,Stack,type QRCodeState} from "../../index";
const meta={title:"03 Components/Link sharing",parameters:{layout:"padded"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
function Example(){
 const [url,setUrl]=useState("https://example.org/join"),[allowed,setAllowed]=useState(true),[failure,setFailure]=useState(true);
 return <Stack><h2>Link sharing</h2>
  <CopyLinkButton url={url} allowed={allowed} accessLabel="Sign-in required." writeText={async()=>{if(failure)throw Error("Clipboard unavailable");}}/>
  <Button onClick={()=>setFailure(false)}>Allow example clipboard</Button>
  <Button onClick={()=>setUrl("https://example.org/new")}>Change destination</Button>
  <Button onClick={()=>setAllowed(false)}>Withdraw sharing permission</Button>
 </Stack>;
}
export const CopyRecovery:Story={render:()=> <Example/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 await userEvent.click(c.getByRole("button",{name:"Copy link"}));
 await expect(c.getByRole("textbox",{name:"Link to copy manually"})).toHaveValue("https://example.org/join");
 await userEvent.click(c.getByRole("button",{name:"Allow example clipboard"}));
 await userEvent.click(c.getByRole("button",{name:"Copy link"}));
 await expect(c.getByRole("button",{name:"Copied"})).toBeVisible();
 await userEvent.click(c.getByRole("button",{name:"Change destination"}));
 await expect(c.getByRole("button",{name:"Copy link"})).toBeEnabled();
 await userEvent.click(c.getByRole("button",{name:"Withdraw sharing permission"}));
 await expect(c.getByRole("button",{name:"Copy link"})).toBeDisabled();
}};
function QRExample(){
 const [state,setState]=useState<QRCodeState>({kind:"idle"});
 return <Stack><h2>QR sharing example</h2><QRCodePanel title="Registration QR" allowed state={state} onGenerate={()=>setState({kind:"failed",detail:"Local QR generation failed."})} onRetry={()=>setState({kind:"loading"})}
 alternative={<CopyLinkButton url="https://example.org/register" allowed/>}/>
 <QRCodePanel title="Restricted QR" state={{kind:"ready",imageSrc:"https://example.org/private.png"}}/>
 </Stack>;
}
export const VisualReview:Story={render:()=> <QRExample/>};
export const QRRecovery:Story={render:()=> <QRExample/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 await userEvent.click(c.getByRole("button",{name:"Show QR code"}));
 await expect(c.getByText("Local QR generation failed.")).toBeVisible();
 await userEvent.click(c.getByRole("button",{name:"Retry"}));
 await expect(c.getByText("Preparing QR code…")).toBeVisible();
 await expect(c.getByText("QR code unavailable for this destination.")).toBeVisible();
 await expect(c.queryByRole("img")).not.toBeInTheDocument();
}};
