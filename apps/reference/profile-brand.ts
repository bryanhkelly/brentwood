import {
  exampleClassArtwork,
  exampleCommunityHealthCover,
  exampleOrganizationMark,
  exampleSiteArtwork,
  exampleShcuCover,
  exampleShcuMark,
} from "../../src/reference/fixtures/example-record-images.ts";
import type { WebsiteSnapshot } from "../../src/reference/fixtures/site-launch-state.ts";
import {
  publicInstitutionHref,
  publicLearningSite,
  publicLearningSiteHref,
  type DemoOffering,
} from "./ecosystem-state.ts";

export type ProfileBrand = {
  imageSrc?: string;
  coverImageSrc?: string;
  coverImageFit?: "cover" | "contain";
  brandAccent?: string;
  about?: string;
  welcomeMessage?: string;
  revision?: number;
};

/** This reference app has one mutable website publication, owned by the center site.
 * Never assign it to another site or institution based on editable display text. */
export function siteProfileBrand(id: string, website?: WebsiteSnapshot): ProfileBrand {
  if (id === "shcu-reference-site") return { coverImageSrc: exampleShcuCover, brandAccent: "#18364b" };
  if (
    id !== "community-learning-center" ||
    !website ||
    website.published === null ||
    !website.approved.includes(website.published)
  )
    return {};
  const revision = website.revisions.find((item) => item.id === website.published);
  if (!revision) return {};
  const content = revision.content;
  return {
    imageSrc: content.logoId === "mark" ? exampleOrganizationMark : undefined,
    coverImageSrc:
      content.heroMediaId === "site"
        ? exampleSiteArtwork
        : content.heroMediaId === "class"
          ? exampleClassArtwork
          : undefined,
    coverImageFit: "contain",
    about: content.about,
    welcomeMessage: content.welcomeMessage || undefined,
    revision: revision.id,
  };
}

/** SHCU imagery is explicitly fictional; the center publication is not its brand. */
export function institutionProfileBrand(id: string): ProfileBrand {
  return id === "shcu" ? { imageSrc: exampleShcuMark, coverImageSrc: exampleShcuCover, brandAccent: "#18364b" } : {};
}

export function offeringProfileBrand(
  offering: Pick<DemoOffering, "organization" | "site"> & Partial<Pick<DemoOffering, "id">>,
  website?: WebsiteSnapshot,
) {
  const institutionHref = publicInstitutionHref(offering.organization);
  const siteHref = publicLearningSiteHref(offering);
  const institution = institutionProfileBrand(institutionHref?.split("/").at(-1) ?? "");
  const site = siteProfileBrand(siteHref?.split("/").at(-1) ?? "", website);
  return {
    institutionImageSrc: institution.imageSrc,
    siteImageSrc: site.imageSrc,
    imageSrc:
      offering.id && ["demo-shcu-digital", "demo-technology", "demo-online-safety"].includes(offering.id)
        ? exampleClassArtwork
        : undefined,
    coverImageSrc:
      offering.id === "demo-community"
        ? exampleCommunityHealthCover
        : (institution.coverImageSrc ?? site.coverImageSrc),
    coverImageFit:
      offering.id === "demo-community" || institution.coverImageSrc ? ("cover" as const) : site.coverImageFit,
    brandAccent: institution.brandAccent ?? site.brandAccent,
  };
}

/** Canonical presentation projection for all institution references. Unresolved names stay plain text. */
export function institutionAttribution(name: string) {
  const href = publicInstitutionHref(name);
  return { name, href, imageSrc: institutionProfileBrand(href?.split("/").at(-1) ?? "").imageSrc };
}

export function siteAttribution(id: string | undefined, website?: WebsiteSnapshot) {
  const site = id ? publicLearningSite(id) : undefined;
  if (!site) return undefined;
  return {
    name: site.name,
    href: "#/community/sites/" + site.id,
    imageSrc: siteProfileBrand(site.id, website).imageSrc,
  };
}

export function offeringAttribution(offering: Pick<DemoOffering, "organization" | "site">, website?: WebsiteSnapshot) {
  const siteHref = publicLearningSiteHref(offering);
  return {
    provider: institutionAttribution(offering.organization),
    site: siteAttribution(siteHref?.split("/").at(-1), website) ?? {
      name: offering.site,
      href: undefined,
      imageSrc: undefined,
    },
  };
}
