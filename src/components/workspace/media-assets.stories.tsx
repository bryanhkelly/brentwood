import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { ImageUploader, ImageGallery, ImageMetadataFields, ImageCropper, ImagePreview, AudioPlayer, DocumentPreview, Stack,
  type ImageAsset,type ImageCrop,type CropAspectRatio,type AttachmentItem,type ImageMetadata } from "../../index";
const meta={title:"03 Components/Media assets",parameters:{layout:"padded"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
// Original fictional vector fixture; no external dependency.
const picture=(color:string)=>"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="'+color+'"/><rect x="50" y="50" width="120" height="80" fill="white"/></svg>');
const images:ImageAsset[]=[
  {id:"1",name:"Community image",src:picture("#304665"),alt:"White rectangle on blue background",width:400,height:300},
  {id:"2",name:"Learning image",src:picture("#47705c"),alt:"White rectangle on green background",width:400,height:300},
];
function AssetExample(){
  const [selected,setSelected]=useState("1");
  const [metadata,setMetadata]=useState<ImageMetadata>({name:"Community image",alt:"White rectangle on blue background"});
  const [ratio,setRatio]=useState<CropAspectRatio>("free");
  const [crop,setCrop]=useState<ImageCrop>({x:0,y:0,width:400,height:300});
  const [files,setFiles]=useState<AttachmentItem[]>([]);
  const item=images.find(image=>image.id===selected)??images[0]!;
  return <Stack className="max-w-2xl">
    <h2 className="text-lg font-semibold">Image asset management</h2>
    <ImageUploader label="Choose image" items={files} onSelectFiles={results=>setFiles(results.map(({file,rejection},i)=>({
      id:String(i),name:file.name,mimeType:file.type,size:file.size,state:rejection?{kind:"rejected",detail:rejection}:{kind:"selected"},actions:{remove:true}
    })))} actions={{onRemove:id=>setFiles(items=>items.filter(item=>item.id!==id))}}/>
    <ImageGallery label="Available images" items={images} selectedId={selected} onSelect={id=>{
      const next=images.find(image=>image.id===id);if(!next)return;
      setSelected(id);setMetadata({name:next.name,alt:next.alt});
    }}/>
    <ImageMetadataFields value={metadata} onChange={setMetadata}/>
    <ImageCropper src={item.src} alt={metadata.alt} sourceWidth={400} sourceHeight={300} value={crop} ratio={ratio} onChange={setCrop} onRatioChange={setRatio}/>
  </Stack>;
}
export const VisualReview:Story={render:()=> <AssetExample/>};
export const AssetInteraction:Story={render:()=> <AssetExample/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await userEvent.click(canvas.getByRole("button",{name:"Learning image"}));
  await expect(canvas.getByRole("button",{name:"Learning image"})).toHaveAttribute("aria-pressed","true");
  await expect(canvas.getByRole("textbox",{name:"Image name"})).toHaveValue("Learning image");
  await userEvent.selectOptions(canvas.getByLabelText("Aspect ratio"),"1:1");
  await expect(canvas.getByLabelText("Crop width (pixels)")).toHaveValue(300);
  await expect(canvas.getByLabelText("Crop height (pixels)")).toHaveValue(300);
  await expect(canvas.getByLabelText("Crop height (pixels)")).toBeDisabled();
  await expect(canvas.getByRole("img",{name:/Crop preview/})).toHaveAttribute("viewBox","0 0 300 300");
  await userEvent.upload(canvas.getByLabelText("Choose image"),new File(["image"],"sample.png",{type:"image/png"}));
  await expect(canvas.getByText("sample.png")).toBeVisible();
}};
export const ImageFailure:Story={render:()=> <ImagePreview title="Example image" alt="Example" state={{kind:"ready",src:"data:image/png;base64,invalid"}}/>,play:async({canvasElement})=>{
  await waitFor(()=>expect(within(canvasElement).getByText("Image could not be displayed.")).toBeVisible());
}};
function DocumentExample(){
  const [page,setPage]=useState("1");
  const [message,setMessage]=useState("");
  return <Stack className="max-w-xl"><DocumentPreview title="Evidence document" pages={images} pageId={page} onPageChange={setPage}
    state={{kind:"ready"}} downloadAllowed onDownload={()=>setMessage("Download requested")}/><p role="status">{message}</p></Stack>;
}
export const DocumentPagination:Story={render:()=> <DocumentExample/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByRole("button",{name:"Previous page"})).toBeDisabled();
  await userEvent.click(canvas.getByRole("button",{name:"Next page"}));
  await expect(canvas.getByText("Page 2 of 2")).toBeVisible();
  await expect(canvas.getByRole("button",{name:"Next page"})).toBeDisabled();
  await userEvent.click(canvas.getByRole("button",{name:"Download document"}));
  await expect(canvas.getByText("Download requested")).toBeVisible();
}};
export const AudioUnavailable:Story={render:()=> <AudioPlayer title="Example audio" state={{kind:"unavailable",message:"No authorized recording supplied."}}
  transcript={[{id:"1",timeLabel:"00:00",text:"Welcome to the learning session."}]}/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByText("No authorized recording supplied.")).toBeVisible();
  await expect(canvas.getByText("Welcome to the learning session.")).toBeVisible();
}};
