import { ModalFrame, type ModalFrameProps } from "./modal-frame";

type ModalProps = Omit<ModalFrameProps, "frame" | "side" | "size"> & {
  /** A dialog becomes a bottom sheet on narrow screens when requested by the composition. */
  presentation?: "dialog" | "sheet";
};

/** Short blocking task with one canonical header, body and optional action footer. */
export function Modal({ presentation = "dialog", ...props }: ModalProps) {
  return <ModalFrame {...props} frame={presentation} />;
}
