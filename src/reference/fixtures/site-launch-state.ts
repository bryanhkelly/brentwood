import { siteDesigns, siteTemplateContracts } from "./website-template-catalog.ts";

// Synthetic reference projections of the existing CAN OS launch and Becomuna website revision workflows.
export const palettes = ["signature", "heritage", "forest", "copper", "coastal", "harbor"] as const;
export const typography = ["editorial", "traditional", "contemporary"] as const;

export type LaunchSnapshot = {
  savedName: string;
  outreach: boolean;
  review: boolean;
  generation: "idle" | "queued" | "running" | "partial" | "succeeded";
  enrollment: boolean;
};

export const initialLaunch: LaunchSnapshot = {
  savedName: "",
  outreach: false,
  review: false,
  generation: "idle",
  enrollment: false,
};

export type WebsiteDraft = {
  identity: string;
  about: string;
  contact: string;
  palette: string;
  typography: string;
  faculty: string;
  templateCode: string;
  designId: string;
};

export type WebsiteRevision = {
  id: number;
  content: WebsiteDraft;
};

export type WebsiteSnapshot = {
  revisions: WebsiteRevision[];
  approved: number[];
  published: number | null;
};

export const initialWebsite: WebsiteSnapshot = { revisions: [], approved: [], published: null };

export function initialWebsiteDraft(identity = "Community Learning Center", faculty = "Jordan Williams"): WebsiteDraft {
  return {
    identity,
    about: "Community-rooted learning for young people, adults and families.",
    contact: "learning@example.org",
    palette: "signature",
    typography: "editorial",
    faculty,
    templateCode: "community-center",
    designId: "community",
  };
}

export function validWebsiteDraft(draft: WebsiteDraft) {
  return (
    !!draft.identity.trim() &&
    draft.identity.length <= 200 &&
    !!draft.about.trim() &&
    draft.about.length <= 4000 &&
    !!draft.contact.trim() &&
    draft.contact.length <= 200 &&
    (palettes as readonly string[]).includes(draft.palette) &&
    (typography as readonly string[]).includes(draft.typography) &&
    typeof draft.faculty === "string" &&
    draft.faculty.length <= 200 &&
    siteTemplateContracts.some((item) => item.code === draft.templateCode) &&
    siteDesigns.some((item) => item.id === draft.designId)
  );
}

export function saveWebsiteRevision(state: WebsiteSnapshot, content: WebsiteDraft): WebsiteSnapshot {
  if (!validWebsiteDraft(content)) return state;
  const latest = state.revisions.at(-1);
  if (latest && JSON.stringify(latest.content) === JSON.stringify(content)) return state;
  return {
    ...state,
    revisions: [...state.revisions, { id: (latest?.id ?? 0) + 1, content: { ...content } }],
  };
}

export function approveWebsiteRevision(state: WebsiteSnapshot, id: number): WebsiteSnapshot {
  if (!state.revisions.some((revision) => revision.id === id) || state.approved.includes(id)) return state;
  return { ...state, approved: [...state.approved, id] };
}

export function publishWebsiteRevision(state: WebsiteSnapshot, id: number): WebsiteSnapshot {
  if (!state.approved.includes(id) || !state.revisions.some((revision) => revision.id === id)) return state;
  return { ...state, published: id };
}

export function restoreWebsite(raw: unknown): WebsiteSnapshot {
  if (!raw || typeof raw !== "object") return { ...initialWebsite };
  const input = raw as Partial<WebsiteSnapshot>;
  const revisions: WebsiteRevision[] = [];
  if (Array.isArray(input.revisions)) {
    for (const value of input.revisions) {
      if (
        value &&
        typeof value === "object" &&
        Number.isSafeInteger(value.id) &&
        value.id > (revisions.at(-1)?.id ?? 0) &&
        value.content &&
        typeof value.content === "object" &&
        (["identity", "about", "contact", "palette", "typography", "faculty"] as const).every(
          (key) => typeof value.content[key] === "string",
        ) &&
        validWebsiteDraft({ ...initialWebsiteDraft(), ...value.content })
      ) {
        revisions.push({ id: value.id, content: { ...initialWebsiteDraft(), ...value.content } });
      }
    }
  }
  const ids = new Set(revisions.map((revision) => revision.id));
  const approved = Array.isArray(input.approved) ? [...new Set(input.approved.filter((id) => ids.has(id)))] : [];
  const published = typeof input.published === "number" && approved.includes(input.published) ? input.published : null;
  return { revisions, approved, published };
}

export function restoreLaunch(raw: unknown, websitePublished: boolean): LaunchSnapshot {
  if (!raw || typeof raw !== "object") return { ...initialLaunch };
  const v = raw as Partial<LaunchSnapshot>;
  const savedName = typeof v.savedName === "string" ? v.savedName.trim().slice(0, 200) : "";
  const outreach = !!savedName && v.outreach === true;
  const generation =
    outreach && ["queued", "running", "partial", "succeeded"].includes(v.generation ?? "") ? v.generation! : "idle";
  const review = generation === "succeeded" && v.review === true;
  return { savedName, outreach, generation, review, enrollment: websitePublished && review && v.enrollment === true };
}
