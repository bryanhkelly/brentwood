import {
  exampleClassArtwork,
  exampleOrganizationMark,
  exampleSiteArtwork,
  exampleShcuCover,
  exampleShcuMark,
} from "../../src/reference/fixtures/example-record-images.ts";
import type { WebsiteSnapshot } from "../../src/reference/fixtures/site-launch-state.ts";
import { publicInstitutionHref, publicLearningSiteHref, type DemoOffering } from "./ecosystem-state.ts";

export type ProfileBrand = {
  imageSrc?: string;
  coverImageSrc?: string;
  coverImageFit?: "cover" | "contain";
  about?: string;
  welcomeMessage?: string;
  revision?: number;
};

/** This reference app has one mutable website publication, owned by the center site.
 * Never assign it to another site or institution based on editable display text. */
export function siteProfileBrand(id: string, website?: WebsiteSnapshot): ProfileBrand {
  if (id === "shcu-reference-site") return { coverImageSrc: exampleShcuCover };
  if (id !== "community-learning-center" || !website || website.published === null ||
      !website.approved.includes(website.published)) return {};
  const revision = website.revisions.find((item) => item.id === website.published);
  if (!revision) return {};
  const content = revision.content;
  return {
    imageSrc: content.logoId === "mark" ? exampleOrganizationMark : undefined,
    coverImageSrc: content.heroMediaId === "site" ? exampleSiteArtwork :
      content.heroMediaId === "class" ? exampleClassArtwork : undefined,
    coverImageFit: "contain",
    about: content.about,
    welcomeMessage: content.welcomeMessage || undefined,
    revision: revision.id,
  };
}

/** SHCU imagery is explicitly fictional; the center publication is not its brand. */
export function institutionProfileBrand(id: string): ProfileBrand {
  return id === "shcu" ? { imageSrc: exampleShcuMark, coverImageSrc: exampleShcuCover } : {};
}

export function offeringProfileBrand(offering: Pick<DemoOffering, "organization" | "site">, website?: WebsiteSnapshot) {
  const institutionHref = publicInstitutionHref(offering.organization);
  const siteHref = publicLearningSiteHref(offering);
  const institution = institutionProfileBrand(institutionHref?.split("/").at(-1) ?? "");
  const site = siteProfileBrand(siteHref?.split("/").at(-1) ?? "", website);
  return {
    institutionImageSrc: institution.imageSrc,
    siteImageSrc: site.imageSrc,
    imageSrc: exampleClassArtwork,
    coverImageSrc: institution.coverImageSrc ?? site.coverImageSrc,
    coverImageFit: institution.coverImageSrc ? "cover" as const : site.coverImageFit,
  };
}
