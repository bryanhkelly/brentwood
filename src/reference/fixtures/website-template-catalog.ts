// Recovered from CAN OS src/domain/public-site-templates.ts and WebsiteTemplateGallery.tsx.
// Structural designs are separate from the versioned Becomuna site-type template contracts.
export const siteDesigns = [
  {
    id: "heritage",
    name: "Heritage Academy",
    description: "An editorial, academically grounded school website.",
    character: "Classical • Spacious • Established",
  },
  {
    id: "community",
    name: "Community & Faith",
    description: "A welcoming story-led experience with people and belonging first.",
    character: "Warm • Relational • Rooted",
  },
  {
    id: "modern",
    name: "Modern Learning",
    description: "An energetic, information-first campus experience.",
    character: "Bold • Precise • Contemporary",
  },
  {
    id: "bright-futures",
    name: "Bright Futures",
    description: "A clear, joyful introduction for families and younger learners.",
    character: "Optimistic • Open • Approachable",
  },
  {
    id: "summit",
    name: "Summit Preparatory",
    description: "An immersive, ambitious story of growth and discovery.",
    character: "Cinematic • Aspirational • Focused",
  },
  {
    id: "classic",
    name: "Heritage Classical",
    description:
      "An enduring school prospectus with an institutional crest, pillars and traditional campus composition.",
    character: "Traditional • Collegiate • Refined",
  },
  {
    id: "campus",
    name: "Campus Life",
    description: "A photographic school journal built around editorial stories and a campus mosaic.",
    character: "Photographic • Energetic • Human",
  },
] as const;

export const siteTemplateContracts = [
  { code: "community-center", name: "Community Center" },
  { code: "licensed-school", name: "Licensed School" },
  { code: "learning-program", name: "Learning Program" },
  { code: "adult-learning", name: "Adult Learning" },
  { code: "older-adult-learning", name: "Older Adult Learning" },
  { code: "virtual-site", name: "Virtual Site" },
  { code: "interest-event", name: "Interest Event" },
] as const;

// Public-site color samples recovered from CAN OS site-theme.ts. These are
// website identity data, not replacements for Brentwood application tokens.
export const websitePalettes = [
  { id: "signature", label: "Signature", ink: "#112d34", secondary: "#315d4c", accent: "#bb8a48", canvas: "#f8f6f0" },
  { id: "heritage", label: "Heritage", ink: "#162b45", secondary: "#354f65", accent: "#9d7136", canvas: "#faf6ed" },
  { id: "forest", label: "Forest", ink: "#173e35", secondary: "#42624c", accent: "#b08040", canvas: "#f8f8f0" },
  { id: "copper", label: "Copper", ink: "#4a3028", secondary: "#734f42", accent: "#a2643d", canvas: "#fbf6f0" },
  { id: "coastal", label: "Coastal", ink: "#174153", secondary: "#427a78", accent: "#956e3e", canvas: "#f5f9f8" },
  { id: "harbor", label: "Harbor", ink: "#561c31", secondary: "#793a4c", accent: "#c98883", canvas: "#fbf6f2" },
  { id: "oxford", label: "Oxford", ink: "#142D50", secondary: "#862B39", accent: "#C6A15B", canvas: "#FAF8F3" },
  { id: "electric", label: "Electric", ink: "#181B35", secondary: "#5945E8", accent: "#00D9D0", canvas: "#F7F7FF" },
  { id: "evergreen", label: "Evergreen", ink: "#173F35", secondary: "#52845C", accent: "#B4CD83", canvas: "#F8FAF4" },
  { id: "sunburst", label: "Sunburst", ink: "#173AA4", secondary: "#FF6B24", accent: "#FFCB32", canvas: "#FFF9ED" },
  { id: "monochrome", label: "Monochrome", ink: "#171717", secondary: "#424242", accent: "#969696", canvas: "#FFFFFF" },
  { id: "terracotta", label: "Terracotta", ink: "#743B2B", secondary: "#C45E3D", accent: "#E6A478", canvas: "#FCF5EC" },
  { id: "pacific", label: "Pacific", ink: "#07546B", secondary: "#008DAB", accent: "#60D5C5", canvas: "#F5FCFF" },
  { id: "majesty", label: "Majesty", ink: "#3D165C", secondary: "#7543A5", accent: "#D6B354", canvas: "#FAF6FF" },
  { id: "bloom", label: "Bloom", ink: "#831843", secondary: "#DB2777", accent: "#F9A8D4", canvas: "#FFF7FA" },
  { id: "varsity", label: "Varsity", ink: "#222222", secondary: "#C8102E", accent: "#F1B82D", canvas: "#FFFFFF" },
  { id: "botanical", label: "Botanical", ink: "#353D23", secondary: "#929D4C", accent: "#E8AA59", canvas: "#FAF9F1" },
  { id: "horizon", label: "Horizon", ink: "#263A74", secondary: "#EF6461", accent: "#F6BD60", canvas: "#FFFAF3" },
] as const;

export const sitePaletteChoices = websitePalettes.map(({ id, label, ink, secondary, accent }) => ({
  id,
  label,
  swatches: [
    { label: "Primary", color: ink },
    { label: "Secondary", color: secondary },
    { label: "Accent", color: accent },
  ],
}));

export const websiteFonts = [
  { id: "georgia", label: "Georgia", family: "Georgia, Cambria, serif" },
  { id: "cambria", label: "Cambria", family: "Cambria, Georgia, serif" },
  { id: "palatino", label: "Palatino", family: "Palatino, Georgia, serif" },
  { id: "times", label: "Times New Roman", family: "Times New Roman, Times, serif" },
  { id: "arial", label: "Arial", family: "Arial, Helvetica, sans-serif" },
  { id: "verdana", label: "Verdana", family: "Verdana, Geneva, sans-serif" },
  { id: "trebuchet", label: "Trebuchet", family: "Trebuchet MS, Arial, sans-serif" },
  { id: "system", label: "System", family: "system-ui, sans-serif" },
] as const;

export const websiteMediaChoices = [
  { id: "site", label: "Community center illustration" },
  { id: "class", label: "Digital learning illustration" },
] as const;

type Rectangle = readonly [number, number, number, number, number?];
export const structuralLayouts: Record<string, readonly Rectangle[]> = {
  heritage: [
    [0, 0, 200, 17, 1],
    [13, 27, 83, 9, 2],
    [13, 42, 76, 4],
    [13, 51, 59, 4],
    [107, 24, 80, 59, 0],
    [13, 94, 84, 45, 0],
    [103, 94, 84, 45, 0],
  ],
  community: [
    [0, 0, 200, 17, 1],
    [13, 26, 78, 60, 0],
    [102, 29, 85, 9, 2],
    [102, 45, 74, 4],
    [102, 54, 62, 4],
    [13, 96, 54, 40, 0],
    [73, 96, 54, 40, 0],
    [133, 96, 54, 40, 0],
  ],
  modern: [
    [0, 0, 42, 142, 1],
    [55, 12, 128, 10, 2],
    [55, 32, 132, 55, 0],
    [55, 98, 92, 5, 2],
    [55, 112, 124, 4],
    [55, 123, 94, 4],
  ],
  "bright-futures": [
    [0, 0, 200, 20, 1],
    [0, 20, 200, 65, 0],
    [13, 35, 108, 9, 2],
    [13, 50, 94, 4],
    [13, 61, 73, 4],
    [13, 96, 54, 42, 0],
    [73, 96, 54, 42, 0],
    [133, 96, 54, 42, 0],
  ],
  summit: [
    [0, 0, 200, 87, 0],
    [12, 22, 122, 11, 2],
    [12, 42, 110, 4],
    [12, 52, 90, 4],
    [12, 98, 176, 42, 1],
  ],
  classic: [
    [0, 0, 200, 12, 1],
    [47, 24, 106, 10, 2],
    [35, 42, 130, 4],
    [17, 58, 166, 62, 0],
    [47, 130, 106, 5, 1],
  ],
  campus: [
    [0, 0, 200, 18, 1],
    [13, 28, 86, 10, 2],
    [13, 46, 77, 4],
    [111, 28, 77, 60, 0],
    [13, 63, 87, 25, 0],
    [13, 100, 54, 40, 0],
    [73, 100, 54, 40, 0],
    [133, 100, 54, 40, 0],
  ],
};
