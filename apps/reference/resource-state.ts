// Browser-local synthetic resource evidence. No upload, scanner, provider request or access token storage.
export type ResourceOwner = "community" | "partner";
export type ResourcePurpose = "instruction" | "meeting" | "website" | "distribution";
export type ResourceUpload = {
  id: string;
  owner: ResourceOwner;
  title: string;
  body: string;
  state: "pending" | "verified" | "cancelled";
};
export type ResourceVersion = { id: string; revision: number; uploadId: string; title: string };
export type DocumentRecord = { id: string; owner: ResourceOwner; versions: ResourceVersion[] };
export type ExternalRecord = {
  id: string;
  owner: ResourceOwner;
  title: string;
  provider: string;
  canonicalUrl: string;
  kind: string;
  resolution: "recognized" | "unclassified";
  access: "unknown";
};
export type ResourceGrant = {
  id: string;
  resourceId: string;
  owner: ResourceOwner;
  grantee: ResourceOwner;
  purpose: ResourcePurpose;
  validFrom: number;
  validTo: number;
  revoked: boolean;
};
export type ResourcePin = { lesson: string; documentId: string; versionId: string };
export type ResourceState = {
  uploads: ResourceUpload[];
  documents: DocumentRecord[];
  external: ExternalRecord[];
  grants: ResourceGrant[];
  pins: ResourcePin[];
};
const lessons = ["intro", "practice", "apply", "review"];
const purposes: ResourcePurpose[] = ["instruction", "meeting", "website", "distribution"];
const ownerValid = (owner: unknown): owner is ResourceOwner => owner === "community" || owner === "partner";
const id = (prefix: string, rows: readonly { id: string }[]) =>
  prefix + (Math.max(0, ...rows.map((row) => Number(row.id.slice(prefix.length)) || 0)) + 1);
export function initialResources(): ResourceState {
  return {
    uploads: [
      {
        id: "upload-1",
        owner: "community",
        title: "Source evaluation checklist",
        body: "Identify the publisher, check the date, and compare supporting evidence before sharing information.",
        state: "verified",
      },
    ],
    documents: [
      {
        id: "document-1",
        owner: "community",
        versions: [{ id: "document-1-v1", revision: 1, uploadId: "upload-1", title: "Source evaluation checklist" }],
      },
    ],
    external: [],
    grants: [],
    pins: [{ lesson: "intro", documentId: "document-1", versionId: "document-1-v1" }],
  };
}
export function beginResourceUpload(
  state: ResourceState,
  owner: ResourceOwner,
  title: string,
  body: string,
): ResourceState {
  if (!ownerValid(owner) || !title.trim() || title.length > 200 || !body.trim() || body.length > 12000) return state;
  return {
    ...state,
    uploads: [
      ...state.uploads,
      { id: id("upload-", state.uploads), owner, title: title.trim(), body: body.trim(), state: "pending" },
    ],
  };
}
export function resolveResourceUpload(
  state: ResourceState,
  owner: ResourceOwner,
  uploadId: string,
  result: "verified" | "cancelled",
): ResourceState {
  if (!state.uploads.some((row) => row.id === uploadId && row.owner === owner && row.state === "pending")) return state;
  return { ...state, uploads: state.uploads.map((row) => (row.id === uploadId ? { ...row, state: result } : row)) };
}
export function createDocumentVersion(
  state: ResourceState,
  owner: ResourceOwner,
  uploadId: string,
  documentId: string | null,
  expectedRevision: number,
): ResourceState {
  const upload = state.uploads.find((row) => row.id === uploadId && row.owner === owner && row.state === "verified");
  const existing = state.documents.find((row) => row.id === documentId && row.owner === owner);
  if (
    !upload ||
    (documentId && !existing) ||
    expectedRevision !== (existing?.versions.length ?? 0) ||
    state.documents.some((row) => row.versions.some((version) => version.uploadId === uploadId))
  )
    return state;
  const docId = existing?.id ?? id("document-", state.documents);
  const revision = expectedRevision + 1;
  const version = { id: docId + "-v" + revision, revision, uploadId, title: upload.title };
  return {
    ...state,
    documents: existing
      ? state.documents.map((row) => (row.id === docId ? { ...row, versions: [...row.versions, version] } : row))
      : [...state.documents, { id: docId, owner, versions: [version] }],
  };
}
export function pinResourceVersion(
  state: ResourceState,
  owner: ResourceOwner,
  lesson: string,
  documentId: string,
  versionId: string,
): ResourceState {
  if (
    owner !== "community" ||
    !lessons.includes(lesson) ||
    !state.documents.some(
      (row) => row.id === documentId && row.owner === owner && row.versions.some((version) => version.id === versionId),
    )
  )
    return state;
  return {
    ...state,
    pins: [
      ...state.pins.filter((row) => row.lesson !== lesson || row.documentId !== documentId),
      { lesson, documentId, versionId },
    ],
  };
}
export function lessonResources(state: ResourceState, lesson: string) {
  return state.pins
    .filter((row) => row.lesson === lesson)
    .flatMap((pin) => {
      const version = state.documents
        .find((row) => row.id === pin.documentId && row.owner === "community")
        ?.versions.find((row) => row.id === pin.versionId);
      const upload = state.uploads.find(
        (row) => row.id === version?.uploadId && row.owner === "community" && row.state === "verified",
      );
      return version && upload ? [{ ...version, body: upload.body }] : [];
    });
}
export function describeExternal(input: string) {
  if (input.length > 4096 || input !== input.trim() || /[\s\\]/.test(input)) return undefined;
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return undefined;
  }
  const host = url.hostname;
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    !host.includes(".") ||
    /^[\d.]+$/.test(host) ||
    host.endsWith(".") ||
    /(?:^|\.)(localhost|local|internal|test|invalid)$/.test(host)
  )
    return undefined;
  let provider = "web",
    kind = "website",
    canonicalUrl = url.origin;
  if ((host === "zoom.us" || host.endsWith(".zoom.us")) && /^\/(j|w)\/\d{9,11}\/?$/.test(url.pathname)) {
    provider = "zoom";
    kind = "meeting";
    canonicalUrl += url.pathname;
  } else if (
    ["teams.microsoft.com", "teams.live.com"].includes(host) &&
    /^\/(l\/meetup-join|meet)\//.test(url.pathname)
  ) {
    provider = "teams";
    kind = "meeting";
  } else if (host === "meet.google.com" && /^\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(url.pathname)) {
    provider = "google_meet";
    kind = "meeting";
    canonicalUrl += url.pathname;
  } else if (["docs.google.com", "drive.google.com"].includes(host)) {
    const match = /^\/(document|spreadsheets|presentation|file)\/d\/([A-Za-z0-9_-]{1,200})/.exec(url.pathname);
    if (match) {
      provider = "google_drive";
      kind = match[1] === "file" ? "file" : "document";
      canonicalUrl += "/" + match[1] + "/d/" + match[2];
    }
  } else if (host === "youtu.be" || host === "www.youtube.com" || host === "youtube.com") {
    const video = host === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v");
    if (video && /^[A-Za-z0-9_-]{11}$/.test(video)) {
      provider = "youtube";
      kind = "video";
      canonicalUrl = "https://www.youtube.com/watch?v=" + video;
    }
  } else if (host === "1drv.ms" || host.endsWith(".sharepoint.com")) {
    provider = "microsoft_files";
    kind = "file";
  }
  return {
    provider,
    kind,
    canonicalUrl,
    resolution: provider === "web" ? ("unclassified" as const) : ("recognized" as const),
    access: "unknown" as const,
  };
}
export function registerExternalResource(
  state: ResourceState,
  owner: ResourceOwner,
  title: string,
  url: string,
): ResourceState {
  const descriptor = describeExternal(url);
  if (!ownerValid(owner) || !descriptor || !title.trim() || title.length > 200) return state;
  return {
    ...state,
    external: [...state.external, { id: id("external-", state.external), owner, title: title.trim(), ...descriptor }],
  };
}
export function issueResourceGrant(
  state: ResourceState,
  owner: ResourceOwner,
  resourceId: string,
  grantee: ResourceOwner,
  purpose: ResourcePurpose,
  from: number,
  to: number,
): ResourceState {
  if (
    !state.external.some((row) => row.id === resourceId && row.owner === owner) ||
    !ownerValid(grantee) ||
    owner === grantee ||
    !purposes.includes(purpose) ||
    !Number.isFinite(from) ||
    !Number.isFinite(to) ||
    to <= from ||
    state.grants.some(
      (row) =>
        row.resourceId === resourceId &&
        row.grantee === grantee &&
        row.purpose === purpose &&
        !row.revoked &&
        row.validFrom < to &&
        row.validTo > from,
    )
  )
    return state;
  return {
    ...state,
    grants: [
      ...state.grants,
      {
        id: id("grant-", state.grants),
        resourceId,
        owner,
        grantee,
        purpose,
        validFrom: from,
        validTo: to,
        revoked: false,
      },
    ],
  };
}
export function revokeResourceGrant(state: ResourceState, owner: ResourceOwner, grantId: string): ResourceState {
  if (!state.grants.some((row) => row.id === grantId && row.owner === owner && !row.revoked)) return state;
  return { ...state, grants: state.grants.map((row) => (row.id === grantId ? { ...row, revoked: true } : row)) };
}
export function resourceGrantActive(grant: ResourceGrant, now: number) {
  return !grant.revoked && grant.validFrom <= now && now < grant.validTo;
}
export function restoreResources(raw: unknown): ResourceState {
  if (!raw || typeof raw !== "object") return initialResources();
  const input = raw as Partial<ResourceState>;
  if (![input.uploads, input.documents, input.external, input.grants, input.pins].every(Array.isArray))
    return initialResources();
  const uploads = input.uploads!.filter(
    (row, i, rows) =>
      row &&
      /^upload-[1-9]\d*$/.test(row.id) &&
      ownerValid(row.owner) &&
      typeof row.title === "string" &&
      typeof row.body === "string" &&
      row.title.length <= 200 &&
      row.body.length <= 12000 &&
      ["pending", "verified", "cancelled"].includes(row.state) &&
      rows.findIndex((item) => item?.id === row.id) === i,
  );
  const documents = input.documents!.filter(
    (row, i, rows) =>
      row &&
      /^document-[1-9]\d*$/.test(row.id) &&
      ownerValid(row.owner) &&
      Array.isArray(row.versions) &&
      row.versions.length > 0 &&
      row.versions.every(
        (v, j) =>
          v &&
          v.id === row.id + "-v" + (j + 1) &&
          v.revision === j + 1 &&
          uploads.some(
            (u) => u.id === v.uploadId && u.owner === row.owner && u.state === "verified" && u.title === v.title,
          ),
      ) &&
      rows.findIndex((item) => item?.id === row.id) === i,
  );
  const external = input
    .external!.filter(
      (row, i, rows) =>
        row &&
        /^external-[1-9]\d*$/.test(row.id) &&
        ownerValid(row.owner) &&
        typeof row.title === "string" &&
        typeof row.canonicalUrl === "string" &&
        describeExternal(row.canonicalUrl)?.canonicalUrl === row.canonicalUrl &&
        row.access === "unknown" &&
        rows.findIndex((item) => item?.id === row.id) === i,
    )
    .map((row) => ({
      id: row.id,
      owner: row.owner,
      title: row.title,
      provider: row.provider,
      kind: row.kind,
      canonicalUrl: row.canonicalUrl,
      resolution: row.resolution,
      access: "unknown" as const,
    }));
  const grants = input.grants!.filter(
    (row, i, rows) =>
      row &&
      /^grant-[1-9]\d*$/.test(row.id) &&
      external.some((item) => item.id === row.resourceId && item.owner === row.owner) &&
      ownerValid(row.grantee) &&
      row.grantee !== row.owner &&
      purposes.includes(row.purpose) &&
      Number.isFinite(row.validFrom) &&
      Number.isFinite(row.validTo) &&
      row.validTo > row.validFrom &&
      typeof row.revoked === "boolean" &&
      rows.findIndex((item) => item?.id === row.id) === i,
  );
  const pins = input.pins!.filter(
    (row) =>
      row &&
      lessons.includes(row.lesson) &&
      documents.some(
        (doc) =>
          doc.id === row.documentId &&
          doc.owner === "community" &&
          doc.versions.some((version) => version.id === row.versionId),
      ),
  );
  return { uploads, documents, external, grants, pins };
}
