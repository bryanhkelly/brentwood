import type { Preview } from "@storybook/react-vite";
import "../src/styles.css";
const preview: Preview = {
  parameters:{
    a11y:{test:"error"},
    viewport:{options:{
      phone:{name:"Phone / 390",styles:{width:"390px",height:"844px"}},
      smallPhone:{name:"Small phone / 320",styles:{width:"320px",height:"640px"}},
      tablet:{name:"Tablet / 768",styles:{width:"768px",height:"1024px"}},
      laptop:{name:"Laptop / 1280",styles:{width:"1280px",height:"800px"}},
      desktop:{name:"Desktop / 1440",styles:{width:"1440px",height:"900px"}}
    }},
    options:{storySort:{order:["00 Start here","01 Foundations","02 Primitives","03 Components","04 Composites","05 Interaction patterns","06 Page archetypes","07 Reference experiences","08 Quality lab","09 Developer resources"]}}
  },
  tags:["autodocs"]
};
export default preview;
