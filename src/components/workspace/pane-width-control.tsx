import { Field } from "../ui/field";
import { Select } from "../ui/select";

export type WorkspacePaneSize = "compact" | "standard" | "wide";

export function PaneWidthControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: WorkspacePaneSize;
  onChange: (size: WorkspacePaneSize) => void;
}) {
  return (
    <Field label={label}>
      <Select
        value={value}
        onChange={(event) => {
          const size = event.target.value;
          if (size === "compact" || size === "standard" || size === "wide") onChange(size);
        }}
      >
        <option value="compact">Compact</option>
        <option value="standard">Standard</option>
        <option value="wide">Wide</option>
      </Select>
    </Field>
  );
}
