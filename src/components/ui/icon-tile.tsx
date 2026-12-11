import { ProductIcon, type ProductIconName } from "./product-icon";

/** Internal: the tinted square that identifies a section or record beside its visible title. */
export function IconTile({ name }: { name: ProductIconName }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center bg-[var(--workspace-accent-soft)] text-primary">
      <ProductIcon name={name} />
    </span>
  );
}
