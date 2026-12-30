import { validators } from "tailwind-merge";

const {
  isAny,
  isAnyNonArbitrary,
  isArbitraryFamilyName,
  isArbitraryImage,
  isArbitraryLength,
  isArbitraryNumber,
  isArbitraryPosition,
  isArbitraryShadow,
  isArbitrarySize,
  isArbitraryValue,
  isArbitraryVariable,
  isArbitraryVariableFamilyName,
  isArbitraryVariableImage,
  isArbitraryVariableLength,
  isArbitraryVariablePosition,
  isArbitraryVariableShadow,
  isArbitraryVariableSize,
  isArbitraryVariableWeight,
  isArbitraryWeight,
  isFraction,
  isInteger,
  isNamedContainerQuery,
  isNumber,
  isPercent,
  isTshirtSize,
} = validators;

type Definition = string | ((value: string) => boolean) | { [prefix: string]: Definition[] };

const words = (list: string): Definition[] => list.split(" ");
const group = (prefix: string, scale: Definition[]) => [{ [prefix]: scale }];
/** Groups named after the utility prefix they own, all reading the same scale. */
const sameScale = (prefixes: string, scale: Definition[]) =>
  Object.fromEntries(prefixes.split(" ").map((prefix) => [prefix, group(prefix, scale)]));

const arbitrary = [isArbitraryVariable, isArbitraryValue];
const number = [isNumber, ...arbitrary];
const spacing = [...arbitrary, "px", isNumber];
const inset = [isFraction, "full", "auto", ...spacing];
const align = words("start end center stretch center-safe end-safe");
const sizing = [isFraction, ...words("auto full dvw dvh lvw lvh svw svh min max fit"), ...spacing];
const color = [isAny, ...arbitrary];
const position = words(
  "center top bottom left right top-left left-top top-right right-top bottom-right right-bottom bottom-left left-bottom",
);
const lineStyle = words("solid dashed dotted double");
const lineWidth = ["", isNumber, isArbitraryVariableLength, isArbitraryLength];
const span = ["auto", { span: ["full", isInteger, ...arbitrary] }, isInteger, ...arbitrary];
const sides = "x y s e bs be t r b l".split(" ");
const borderSides = (name: string, scale: Definition[]) =>
  Object.fromEntries(sides.map((side) => [name + "-" + side, group("border-" + side, scale)]));
const prefixed = (prefix: string, names: string) => names.split(" ").map((name) => prefix + name);

/**
 * The part of tailwind-merge's default configuration that the published stylesheet can use.
 * The full default describes every Tailwind utility (masks, filters, scroll snapping and so on)
 * and costs more than the merge engine itself in every consumer. Utilities outside these groups
 * pass through unchanged. `tests/unit/class-groups.test.ts` compares this configuration with the
 * full default for every utility in the source and fails when a newly used utility needs a group.
 *
 * Groups that share a prefix (text, bg, border) must stay in this order: the first match wins.
 */
export const classGroupConfig = () => ({
  cacheSize: 500,
  theme: {},
  classGroups: {
    aspect: group("aspect", ["auto", "square", "video", isFraction, ...arbitrary]),
    "container-type": group("@container", ["", "normal", "size", ...arbitrary]),
    "container-named": [isNamedContainerQuery],
    display: words(
      "block inline-block inline flex inline-flex table inline-table table-caption table-cell table-column table-column-group table-footer-group table-header-group table-row-group table-row flow-root grid inline-grid contents list-item hidden",
    ),
    sr: words("sr-only not-sr-only"),
    isolation: words("isolate isolation-auto"),
    "object-fit": group("object", words("contain cover fill none scale-down")),
    ...sameScale("overflow overflow-x overflow-y", words("auto hidden clip visible scroll")),
    overscroll: group("overscroll", words("auto contain none")),
    position: words("static fixed absolute relative sticky"),
    ...sameScale("inset inset-x inset-y start end top right bottom left", inset),
    visibility: words("visible invisible collapse"),
    z: group("z", [isInteger, "auto", ...arbitrary]),
    basis: group("basis", [isFraction, "full", "auto", isTshirtSize, ...spacing]),
    "flex-direction": group("flex", words("row row-reverse col col-reverse")),
    "flex-wrap": group("flex", words("nowrap wrap wrap-reverse")),
    flex: group("flex", [isNumber, isFraction, "auto", "initial", "none", isArbitraryValue]),
    ...sameScale("shrink grayscale", ["", ...number]),
    order: group("order", [isInteger, "first", "last", "none", ...arbitrary]),
    "grid-cols": group("grid-cols", [isInteger, "none", "subgrid", ...arbitrary]),
    "col-start-end": group("col", span),
    "row-start-end": group("row", span),
    ...sameScale("gap gap-x gap-y p px py ps pe pt pr pb pl space-y", spacing),
    ...sameScale("m mx my ms me mt mr mb ml", ["auto", ...spacing]),
    "justify-content": group("justify", [...align, ...words("between around evenly baseline normal")]),
    "align-items": group("items", [...align, { baseline: ["", "last"] }]),
    "align-self": group("self", ["auto", ...align, { baseline: ["", "last"] }]),
    "place-items": group("place-items", [...align, "baseline"]),
    size: group("size", sizing),
    w: group("w", [isTshirtSize, "screen", ...sizing]),
    "min-w": group("min-w", [isTshirtSize, "screen", "none", ...sizing]),
    "max-w": group("max-w", [isTshirtSize, "screen", "none", "prose", { screen: [isTshirtSize] }, ...sizing]),
    h: group("h", ["screen", "lh", ...sizing]),
    ...sameScale("min-h max-h", ["screen", "lh", "none", ...sizing]),
    "font-size": group("text", ["base", isTshirtSize, isArbitraryVariableLength, isArbitraryLength]),
    "font-style": words("italic not-italic"),
    "font-weight": group("font", [
      ...words("thin extralight light normal medium semibold bold extrabold black"),
      isArbitraryVariableWeight,
      isArbitraryWeight,
    ]),
    "font-family": group("font", [isArbitraryVariableFamilyName, isArbitraryFamilyName, isAnyNonArbitrary]),
    "fvn-spacing": words("proportional-nums tabular-nums"),
    tracking: group("tracking", [...words("tighter tight normal wide wider widest"), ...arbitrary]),
    "line-clamp": group("line-clamp", [isNumber, "none", isArbitraryVariable, isArbitraryNumber]),
    leading: group("leading", [...words("none tight snug normal relaxed loose"), ...spacing]),
    "list-style-type": group("list", [...words("disc decimal none"), ...arbitrary]),
    "text-alignment": group("text", words("left center right justify start end")),
    "text-color": group("text", color),
    "text-decoration": words("underline overline line-through no-underline"),
    "underline-offset": group("underline-offset", ["auto", ...number]),
    "text-transform": words("uppercase lowercase capitalize normal-case"),
    "text-overflow": words("truncate text-ellipsis text-clip"),
    "text-wrap": group("text", words("wrap nowrap balance pretty")),
    "vertical-align": group("align", [
      ...words("baseline top middle bottom text-top text-bottom sub super"),
      ...arbitrary,
    ]),
    whitespace: group("whitespace", words("normal nowrap pre pre-line pre-wrap break-spaces")),
    break: group("break", words("normal words all keep")),
    wrap: group("wrap", words("break-word anywhere normal")),
    "bg-position": group("bg", [
      ...position,
      isArbitraryVariablePosition,
      isArbitraryPosition,
      { position: arbitrary },
    ]),
    "bg-repeat": group("bg", ["no-repeat", { repeat: ["", ...words("x y space round")] }]),
    "bg-size": group("bg", [
      ...words("auto cover contain"),
      isArbitraryVariableSize,
      isArbitrarySize,
      { size: arbitrary },
    ]),
    "bg-image": group("bg", [
      "none",
      {
        linear: [{ to: words("t tr r br b bl l tl") }, isInteger, ...arbitrary],
        radial: ["", ...arbitrary],
        conic: ["", isInteger, ...arbitrary],
      },
      isArbitraryVariableImage,
      isArbitraryImage,
    ]),
    "bg-color": group("bg", color),
    ...Object.fromEntries(
      ["from", "via", "to"].map((stop) => [
        "gradient-" + stop + "-pos",
        group(stop, [isPercent, isArbitraryVariableLength, isArbitraryLength]),
      ]),
    ),
    ...Object.fromEntries(["from", "via", "to"].map((stop) => ["gradient-" + stop, group(stop, color)])),
    rounded: group("rounded", ["", "none", "full", isTshirtSize, ...arbitrary]),
    "border-w": group("border", lineWidth),
    ...borderSides("border-w", lineWidth),
    "divide-y": group("divide-y", lineWidth),
    "border-style": group("border", [...lineStyle, "hidden", "none"]),
    "divide-style": group("divide", [...lineStyle, "hidden", "none"]),
    "border-color": group("border", color),
    ...borderSides("border-color", color),
    "divide-color": group("divide", color),
    "outline-style": group("outline", [...lineStyle, "none", "hidden"]),
    "outline-offset": group("outline-offset", number),
    "outline-w": group("outline", lineWidth),
    "outline-color": group("outline", color),
    shadow: group("shadow", ["", "inner", "none", isTshirtSize, isArbitraryVariableShadow, isArbitraryShadow]),
    "shadow-color": group("shadow", color),
    "ring-w": group("ring", lineWidth),
    "ring-color": group("ring", color),
    opacity: group("opacity", number),
    filter: group("filter", ["", "none", ...arbitrary]),
    "border-collapse": group("border", words("collapse separate")),
    "table-layout": group("table", words("auto fixed")),
    caption: group("caption", words("top bottom")),
    transition: group("transition", ["", ...words("all colors opacity shadow transform none"), ...arbitrary]),
    animate: group("animate", [...words("none spin ping pulse bounce"), ...arbitrary]),
    ...sameScale("rotate scale-x", ["none", ...number]),
    "translate-x": group("translate-x", [isFraction, "full", ...spacing]),
    accent: group("accent", color),
    appearance: group("appearance", words("none auto")),
    cursor: group("cursor", [isAny]),
    "pointer-events": group("pointer-events", words("auto none")),
    resize: group("resize", ["none", "", "y", "x"]),
    touch: group("touch", words("auto none manipulation")),
    fill: group("fill", ["none", ...color]),
    "stroke-w": group("stroke", [isNumber, isArbitraryVariableLength, isArbitraryLength, isArbitraryNumber]),
    stroke: group("stroke", ["none", ...color]),
  },
  conflictingClassGroups: {
    "container-named": ["container-type"],
    overflow: ["overflow-x", "overflow-y"],
    inset: prefixed("", "inset-x inset-y start end top right bottom left"),
    "inset-x": prefixed("", "start end right left"),
    "inset-y": ["top", "bottom"],
    flex: ["basis", "shrink"],
    gap: ["gap-x", "gap-y"],
    p: prefixed("p", "x y s e t r b l"),
    px: prefixed("p", "s e r l"),
    py: ["pt", "pb"],
    m: prefixed("m", "x y s e t r b l"),
    mx: prefixed("m", "s e r l"),
    my: ["mt", "mb"],
    size: ["w", "h"],
    "font-size": ["leading"],
    "line-clamp": ["display", "overflow"],
    ...Object.fromEntries(
      ["border-w", "border-color"].flatMap((name) => [
        [name, sides.map((side) => name + "-" + side)],
        [name + "-x", prefixed(name + "-", "s e r l")],
        [name + "-y", prefixed(name + "-", "bs be t b")],
      ]),
    ),
  },
  conflictingClassGroupModifiers: { "font-size": ["leading"] },
  postfixLookupClassGroups: ["container-type"],
  orderSensitiveModifiers: words(
    "* ** after backdrop before details-content file first-letter first-line marker placeholder selection",
  ) as string[],
});
