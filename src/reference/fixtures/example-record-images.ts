// Original fictional vector assets for visual review; not production photos or logos.
const svg = (body: string) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112">' + body + "</svg>");

export const examplePortrait = svg(
  '<rect width="112" height="112" fill="#dbe7f5"/><path d="M0 112c1-31 26-44 56-44s55 13 56 44" fill="#213a59"/><path d="M42 63h28v19L56 93 42 82z" fill="#b87956"/><ellipse cx="56" cy="43" rx="24" ry="30" fill="#d39a72"/><path d="M31 43C26 10 44 5 61 10c17 0 25 15 21 32L74 30l-6-8c-9 7-23 10-31 10z" fill="#273343"/><path d="M47 55q9 7 18 0" stroke="#824c39" fill="none" stroke-width="2"/><circle cx="46" cy="43" r="2" fill="#273343"/><circle cx="66" cy="43" r="2" fill="#273343"/><path d="m42 79 14 14 14-14 9 5-13 28H46L33 84z" fill="#f4f7fb"/>',
);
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
