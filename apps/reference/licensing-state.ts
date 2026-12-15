import type { AuthoredCourse, CurriculumSnapshot } from "../../src/reference/fixtures/curriculum-state.ts";
import { isPracticeSite, type PracticeSite } from "./educator-state.ts";

export type Listing = {
  id: string;
  courseId: string;
  version: number;
  title: string;
  subject: string;
  description: string;
  price: number;
  status: "listed" | "withdrawn";
};
export type License = {
  id: string;
  listingId: string;
  site: PracticeSite;
  price: number;
  status: "acquired" | "settled";
};
export type LicenseOrder = {
  id: string;
  listingId: string;
  site: PracticeSite;
  version: number;
  currency: "USD";
  amountCents: number;
  status: "pending" | "settled" | "fulfilled";
  paymentReference?: string;
  licenseId?: string;
};
/** A licensed version adopted as supplemental curriculum by one Class at the license's site. */
export type ClassPin = { licenseId: string; classId: string };
export type LicensingState = {
  orders?: LicenseOrder[];
  listings: Listing[];
  licenses: License[];
  classPins: ClassPin[];
};
type Courses = readonly { id: string; title: string; subject: string; curriculum: CurriculumSnapshot }[];

export function initialLicensing(): LicensingState {
  return { listings: [], licenses: [], classPins: [] };
}

export function licensingCourses(primary: CurriculumSnapshot, authored: readonly AuthoredCourse[]): Courses {
  return [
    { id: "ai-business-curriculum", title: "AI for Small Business", subject: "Technology", curriculum: primary },
    ...authored,
  ];
}

function nextId(prefix: string, records: readonly { id: string }[]) {
  return prefix + (Math.max(0, ...records.map((item) => Number(item.id.slice(prefix.length)) || 0)) + 1);
}

function validPrice(price: number) {
  return Number.isSafeInteger(price) && price >= 0 && price <= 10000;
}

export function listCurriculum(
  state: LicensingState,
  courses: Courses,
  courseId: string,
  version: number,
  price: number,
  description: string,
): LicensingState {
  const course = courses.find((item) => item.id === courseId);
  if (
    !course ||
    course.curriculum.published !== version ||
    !course.curriculum.versions.some((item) => item.id === version) ||
    !validPrice(price) ||
    !description.trim() ||
    state.listings.some((item) => item.courseId === courseId && item.version === version && item.status === "listed")
  )
    return state;
  const listing: Listing = {
    id: nextId("listing-", state.listings),
    courseId,
    version,
    title: course.title,
    subject: course.subject,
    description: description.trim().slice(0, 1000),
    price,
    status: "listed",
  };
  return { ...state, listings: [...state.listings, listing] };
}

export function withdrawListing(state: LicensingState, id: string): LicensingState {
  return {
    ...state,
    listings: state.listings.map((item) => (item.id === id ? { ...item, status: "withdrawn" } : item)),
  };
}

function acquireLicense(state: LicensingState, id: string, site: PracticeSite): LicensingState {
  const listing = state.listings.find((item) => item.id === id && item.status === "listed");
  if (
    !listing ||
    !isPracticeSite(site) ||
    state.licenses.some(
      (item) =>
        item.site === site &&
        state.listings.some(
          (entry) =>
            entry.id === item.listingId && entry.courseId === listing.courseId && entry.version === listing.version,
        ),
    )
  )
    return state;
  return {
    ...state,
    licenses: [
      ...state.licenses,
      {
        id: nextId("license-", state.licenses),
        listingId: id,
        site,
        price: listing.price,
        status: "acquired",
      },
    ],
  };
}

export function licenseOrderFor(state: LicensingState, listingId: string, site: PracticeSite) {
  return state.orders?.find((order) => order.listingId === listingId && order.site === site);
}

export function submitLicenseOrder(state: LicensingState, listingId: string, site: PracticeSite): LicensingState {
  const listing = state.listings.find((row) => row.id === listingId && row.status === "listed");
  if (
    !listing ||
    !isPracticeSite(site) ||
    licenseForListing(state, listing, site) ||
    licenseOrderFor(state, listingId, site) ||
    state.orders?.some(
      (order) =>
        order.site === site &&
        state.listings.some(
          (row) => row.id === order.listingId && row.courseId === listing.courseId && row.version === listing.version,
        ),
    )
  )
    return state;
  const orders = state.orders ?? [];
  const order: LicenseOrder = {
    id: nextId("order-", orders),
    listingId,
    site,
    version: listing.version,
    currency: "USD",
    amountCents: listing.price * 100,
    status: listing.price === 0 ? "settled" : "pending",
  };
  return { ...state, orders: [...orders, order] };
}

export function allocateLicensePayment(
  state: LicensingState,
  orderId: string,
  actor: "seller-finance" | "buyer",
  amountCents: number,
  reference: string,
): LicensingState {
  const order = state.orders?.find((row) => row.id === orderId);
  if (
    actor !== "seller-finance" ||
    !order ||
    order.status !== "pending" ||
    !reference.trim() ||
    reference.length > 100 ||
    amountCents !== order.amountCents ||
    state.orders?.some((row) => row.paymentReference === reference)
  )
    return state;
  return {
    ...state,
    orders: state.orders!.map((row) =>
      row.id === orderId ? { ...row, status: "settled", paymentReference: reference } : row,
    ),
  };
}

export function fulfillLicenseOrder(state: LicensingState, orderId: string, site: PracticeSite): LicensingState {
  const order = state.orders?.find((row) => row.id === orderId);
  const listing = state.listings.find((row) => row.id === order?.listingId);
  if (
    !order ||
    order.site !== site ||
    order.status !== "settled" ||
    !listing ||
    listing.version !== order.version ||
    listing.price * 100 !== order.amountCents ||
    (order.amountCents > 0 && !order.paymentReference) ||
    licenseForListing(state, listing, site)
  )
    return state;
  // A submitted order pins the offer; withdrawal prevents new orders, not fulfillment of this commitment.
  const acquired = acquireLicense(
    { ...state, listings: state.listings.map((row) => (row.id === listing.id ? { ...row, status: "listed" } : row)) },
    listing.id,
    site,
  );
  if (acquired.licenses.length === state.licenses.length) return state;
  const license = acquired.licenses.at(-1)!;
  return {
    ...state,
    licenses: acquired.licenses,
    orders: state.orders!.map((row) =>
      row.id === orderId ? { ...row, status: "fulfilled", licenseId: license.id } : row,
    ),
  };
}

export function settleLicense(state: LicensingState, id: string): LicensingState {
  const license = state.licenses.find((item) => item.id === id && item.status === "acquired" && item.price > 0);
  if (!license) return state;
  return { ...state, licenses: state.licenses.map((item) => (item.id === id ? { ...item, status: "settled" } : item)) };
}

export function licenseForListing(state: LicensingState, listing: Listing, site: PracticeSite) {
  return state.licenses.find(
    (item) =>
      item.site === site &&
      state.listings.some(
        (entry) =>
          entry.id === item.listingId && entry.courseId === listing.courseId && entry.version === listing.version,
      ),
  );
}

/**
 * Pins a license to a Class held at the license's own site (`classSite`, from the Class's record). A license
 * may supplement several Classes at its site; each pin is kept once.
 */
export function pinLicensedCurriculum(
  state: LicensingState,
  licenseId: string,
  classId: string,
  classSite: string | undefined,
): LicensingState {
  const license = state.licenses.find((item) => item.id === licenseId);
  if (!license || !classSite || license.site !== classSite) return state;
  if (state.classPins.some((pin) => pin.licenseId === licenseId && pin.classId === classId)) return state;
  return { ...state, classPins: [...state.classPins, { licenseId, classId }] };
}

/** The Classes a license supplements. */
export function licensePins(state: LicensingState, licenseId: string) {
  return state.classPins.filter((pin) => pin.licenseId === licenseId).map((pin) => pin.classId);
}

/** A Class's licensed supplements with their pinned version's items. */
export function licensedMaterials(state: LicensingState, courses: Courses, classId: string) {
  return state.classPins.flatMap(({ licenseId, classId: pinned }) => {
    if (pinned !== classId) return [];
    const license = state.licenses.find((item) => item.id === licenseId);
    const listing = state.listings.find((item) => item.id === license?.listingId);
    const version = courses
      .find((item) => item.id === listing?.courseId)
      ?.curriculum.versions.find((item) => item.id === listing?.version);
    return license && listing && version ? [{ license, listing, items: version.items }] : [];
  });
}

export function licensingTotals(state: LicensingState, site?: PracticeSite) {
  const licenses = state.licenses.filter((item) => !site || item.site === site);
  return {
    acquired: licenses.length,
    collected: licenses.reduce((total, item) => total + item.price * 100, 0),
    settled: licenses.filter((item) => item.status === "settled").reduce((total, item) => total + item.price * 100, 0),
  };
}

/** `classSites` maps each existing Class to its site; pins must match their license's site. */
export function restoreLicensing(
  raw: unknown,
  courses: Courses,
  classSites: Readonly<Record<string, string>> = {},
): LicensingState {
  if (!raw || typeof raw !== "object") return initialLicensing();
  const value = raw as Partial<LicensingState>;
  const listings: Listing[] = [];
  for (const item of Array.isArray(value.listings) ? value.listings : []) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^listing-[1-9]\d*$/.test(item.id) ||
      listings.some((entry) => entry.id === item.id) ||
      typeof item.title !== "string" ||
      typeof item.subject !== "string" ||
      typeof item.description !== "string" ||
      !item.description.trim() ||
      !validPrice(item.price) ||
      !["listed", "withdrawn"].includes(item.status) ||
      !courses
        .find((entry) => entry.id === item.courseId)
        ?.curriculum.versions.some((version) => version.id === item.version)
    )
      continue;
    if (
      item.status === "listed" &&
      listings.some(
        (entry) => entry.courseId === item.courseId && entry.version === item.version && entry.status === "listed",
      )
    )
      continue;
    listings.push({
      id: item.id,
      courseId: item.courseId,
      version: item.version,
      title: item.title.slice(0, 160),
      subject: item.subject.slice(0, 80),
      description: item.description.slice(0, 1000),
      price: item.price,
      status: item.status,
    });
  }
  const licenses: License[] = [];
  for (const item of Array.isArray(value.licenses) ? value.licenses : []) {
    const listing = listings.find((entry) => entry.id === item?.listingId);
    if (
      !listing ||
      !item ||
      typeof item.id !== "string" ||
      !/^license-[1-9]\d*$/.test(item.id) ||
      licenses.some((entry) => entry.id === item.id) ||
      !isPracticeSite(item.site) ||
      item.price !== listing.price ||
      !["acquired", "settled"].includes(item.status) ||
      licenseForListing({ listings, licenses, classPins: [] }, listing, item.site)
    )
      continue;
    licenses.push({
      id: item.id,
      listingId: item.listingId,
      site: item.site,
      price: item.price,
      status: item.price > 0 ? item.status : "acquired",
    });
  }
  const classPins: ClassPin[] = [];
  for (const pin of Array.isArray(value.classPins) ? (value.classPins as unknown[]) : []) {
    const row = pin as Partial<ClassPin> | null;
    if (!row || typeof row.licenseId !== "string" || typeof row.classId !== "string") continue;
    const license = licenses.find((item) => item.id === row.licenseId);
    if (!license || classSites[row.classId] !== license.site) continue;
    if (classPins.some((item) => item.licenseId === row.licenseId && item.classId === row.classId)) continue;
    classPins.push({ licenseId: row.licenseId, classId: row.classId });
  }
  const orders: LicenseOrder[] = [];
  for (const row of Array.isArray(value.orders) ? value.orders : []) {
    const listing = listings.find((item) => item.id === row?.listingId);
    if (
      !row ||
      !listing ||
      !/^order-[1-9]\d*$/.test(row.id) ||
      !isPracticeSite(row.site) ||
      row.version !== listing.version ||
      row.currency !== "USD" ||
      row.amountCents !== listing.price * 100 ||
      !["pending", "settled", "fulfilled"].includes(row.status) ||
      orders.some(
        (old) =>
          old.id === row.id ||
          (old.listingId === row.listingId && old.site === row.site) ||
          (!!row.paymentReference && old.paymentReference === row.paymentReference),
      ) ||
      (row.status !== "pending" &&
        row.amountCents > 0 &&
        (typeof row.paymentReference !== "string" || !row.paymentReference.trim())) ||
      (row.status === "fulfilled" &&
        !licenses.some(
          (license) => license.id === row.licenseId && license.listingId === row.listingId && license.site === row.site,
        ))
    )
      continue;
    orders.push({
      id: row.id,
      listingId: row.listingId,
      site: row.site,
      version: row.version,
      currency: "USD",
      amountCents: row.amountCents,
      status: row.status,
      ...(row.status !== "pending" && typeof row.paymentReference === "string"
        ? { paymentReference: row.paymentReference }
        : {}),
      ...(row.status === "fulfilled" && row.licenseId ? { licenseId: row.licenseId } : {}),
    });
  }
  return { listings, licenses, classPins, ...(Array.isArray(value.orders) ? { orders } : {}) };
}
