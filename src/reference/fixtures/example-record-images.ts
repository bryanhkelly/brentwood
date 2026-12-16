// Fictional visual review assets; not real identity photos or authorized institutional logos.
const svg = (body: string) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112">' + body + "</svg>");

// CC0 synthetic headshots, locally bundled for stable fictional identities.
const portraits: Readonly<Record<string, string>> = {
  teacher: new URL("./portraits/08.jpg", import.meta.url).href,
  "independent-educator": new URL("./portraits/07.jpg", import.meta.url).href,
  adult: new URL("./portraits/13.jpg", import.meta.url).href,
  olderAdult: new URL("./portraits/older-adult.webp", import.meta.url).href,
  family: new URL("./portraits/04.jpg", import.meta.url).href,
  "shcu-maya-thompson": new URL("./portraits/16.jpg", import.meta.url).href,
  "cln-jordan-reed": new URL("./portraits/02.jpg", import.meta.url).href,
  "cln-casey-morgan": new URL("./portraits/09.jpg", import.meta.url).href,
  "cu-riley-james": new URL("./portraits/15.jpg", import.meta.url).href,
};
export function demoPortrait(id: string): string | undefined {
  return Object.hasOwn(portraits, id) ? portraits[id] : undefined;
}
export const examplePortrait = portraits.teacher!;
export const exampleClassArtwork = svg(
  '<rect width="112" height="112" fill="#dce8fa"/><rect x="15" y="24" width="82" height="57" rx="3" fill="#16375e"/><rect x="20" y="29" width="72" height="47" fill="#f7fbff"/><path d="M32 47h15m-15 10h23m10-18 14 14-14 14" stroke="#135fdb" stroke-width="4" fill="none"/><path d="M6 84h100l-8 9H14z" fill="#7794b6"/>',
);
export const exampleOrganizationMark = svg(
  '<rect width="112" height="112" fill="#fff"/><path d="M56 12 99 34v39L56 100 13 73V34z" fill="#135fdb"/><path d="M30 43q13-4 26 6 13-10 26-6v28q-13-4-26 6-13-10-26-6z" fill="#fff"/><path d="M56 49v28" stroke="#135fdb" stroke-width="2"/>',
);
export const exampleSiteArtwork = svg(
  '<rect width="112" height="112" fill="#dbe9f5"/><path d="M0 81 112 70v42H0z" fill="#9cad9d"/><rect x="14" y="45" width="84" height="48" fill="#d0b69c"/><path d="m7 45 49-28 49 28z" fill="#344b69"/><rect x="46" y="59" width="20" height="34" fill="#52627c"/><path d="M25 57h12v17H25zm50 0h12v17H75z" fill="#f6f8fb"/>',
);

/** Illustrative identity for the SHCU demo only; not an authorized institutional logo. */
export const exampleShcuMark = svg(
  '<rect width="112" height="112" fill="#18364b"/><path d="M20 23h72v66H20z" fill="none" stroke="#d9bf8c" stroke-width="2"/><path d="M34 39h44M34 45h44" stroke="#d9bf8c" stroke-width="2"/><text x="56" y="69" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="20" fill="#fff">SHCU</text>',
);
export const exampleShcuCover =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360"><rect width="1200" height="360" fill="#18364b"/><path d="M0 310 480 90 870 360H0Z" fill="#24495a"/><path d="M730 0h470v360H920L730 0Z" fill="#315766"/><path d="M780 0 960 360M820 0l180 360M860 0l180 360" stroke="#d9bf8c" stroke-opacity=".55" stroke-width="2"/><path d="M80 80h180M80 91h120" stroke="#d9bf8c" stroke-width="3"/></svg>',
  );

/** Fictional class-specific banner artwork, shared by class headers and learner home. */
export const exampleCommunityHealthCover =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360"><rect width="1200" height="360" fill="#183f46"/><circle cx="940" cy="180" r="270" fill="#376d72"/><circle cx="260" cy="340" r="260" fill="#28565e"/><path d="M120 180h960" stroke="#86b4ad" stroke-opacity=".55" stroke-width="2"/><g fill="#c4dfd3"><circle cx="475" cy="105" r="42"/><circle cx="600" cy="85" r="49"/><circle cx="725" cy="105" r="42"/><path d="M390 275v-24a85 85 0 0 1 170 0v24zm110 0v-35a100 100 0 0 1 200 0v35zm140 0v-24a85 85 0 0 1 170 0v24z"/></g><circle cx="970" cy="180" r="74" fill="#f1e8cc"/><path d="M950 135h40v25h25v40h-25v25h-40v-25h-25v-40h25z" fill="#376d72"/></svg>',
  );

export const exampleDigitalSkillsCover =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360"><rect width="1200" height="360" fill="#16375e"/><path d="M0 360 420 0h350L350 360z" fill="#244c76"/><circle cx="880" cy="180" r="280" fill="#285681"/><g stroke="#b9d6ec" stroke-width="3" fill="none"><path d="M100 85h250l100 95h180m-530 95h250l100-95m180 0h430"/><circle cx="100" cy="85" r="12"/><circle cx="100" cy="275" r="12"/><circle cx="1060" cy="180" r="12"/></g><rect x="540" y="66" width="350" height="206" rx="12" fill="#dce8fa"/><rect x="555" y="81" width="320" height="176" rx="5" fill="#f7fbff"/><path d="M600 135h74m-74 42h105m25-52 48 48-48 48" fill="none" stroke="#135fdb" stroke-width="14"/><path d="M495 280h440l-35 22H530z" fill="#7794b6"/></svg>',
  );
