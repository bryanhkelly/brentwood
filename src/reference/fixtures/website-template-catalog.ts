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
export const sitePaletteChoices = [
  { id: "signature", label: "Signature", colors: ["#112d34", "#315d4c", "#bb8a48"] },
  { id: "heritage", label: "Heritage", colors: ["#162b45", "#354f65", "#9d7136"] },
  { id: "forest", label: "Forest", colors: ["#173e35", "#42624c", "#b08040"] },
  { id: "copper", label: "Copper", colors: ["#4a3028", "#734f42", "#a2643d"] },
  { id: "coastal", label: "Coastal", colors: ["#174153", "#427a78", "#956e3e"] },
  { id: "harbor", label: "Harbor", colors: ["#561c31", "#793a4c", "#c98883"] },
].map(({ id, label, colors }) => ({
  id,
  label,
  swatches: colors.map((color, index) => ({ label: ["Primary", "Secondary", "Accent"][index]!, color })),
}));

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
