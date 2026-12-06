export type ImageCrop = { x: number; y: number; width: number; height: number };
export type CropAspectRatio = "free" | "1:1" | "4:3" | "16:9" | "3:4";
export type ImageCropperProps = {
  src: string;
  alt: string;
  sourceWidth: number;
  sourceHeight: number;
  value: ImageCrop;
  ratio: CropAspectRatio;
  onChange: (value: ImageCrop) => void;
  onRatioChange: (ratio: CropAspectRatio) => void;
  disabled?: boolean;
  interactive?: boolean;
};
