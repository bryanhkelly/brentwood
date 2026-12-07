import type { CSSProperties, ReactNode } from "react";
import { exampleClassArtwork, exampleOrganizationMark, exampleSiteArtwork } from "../fixtures/example-record-images";
import { enabledWebsitePages, websitePages, type WebsiteDraft } from "../fixtures/site-launch-state";
import { websiteFonts, websitePalettes } from "../fixtures/website-template-catalog";

export type WebsiteEvent = {
  id: string;
  title: string;
  detail: string;
  schedule: string;
  location: string;
  registrationLabel: string;
  href?: string;
};

type Props = {
  content: WebsiteDraft;
  page: string;
  viewport: string;
  onPageChange: (page: string) => void;
  programs?: readonly { title: string; faculty: string; detail: string }[];
  events?: readonly WebsiteEvent[];
};

// Partner website branding is intentionally separate from the authenticated
// Brentwood interface. All styles here use finite public-site catalog values;
// no runtime CSS, remote fonts, arbitrary HTML or external media is accepted.
export function ReferenceWebsiteRenderer({ content, page, viewport, onPageChange, programs = [], events = [] }: Props) {
  const pages = enabledWebsitePages(content).map((id) => websitePages.find((entry) => entry.id === id)!);
  const palette = websitePalettes.find((item) => item.id === content.palette) ?? websitePalettes[0];
  const font = (id: string | undefined, fallback: string) =>
    websiteFonts.find((item) => item.id === id)?.family ?? fallback;
  const display = font(
    content.headingFont,
    content.typography === "contemporary"
      ? "Trebuchet MS, Arial, sans-serif"
      : content.typography === "traditional"
        ? "Cambria, Georgia, serif"
        : "Georgia, Cambria, serif",
  );
  const body = font(content.bodyFont, "Arial, Helvetica, sans-serif");
  const media =
    content.heroMediaId === "site" ? exampleSiteArtwork : content.heroMediaId === "class" ? exampleClassArtwork : null;
  const mobile = viewport === "mobile";
  const heading: CSSProperties = { fontFamily: display, fontWeight: 700, lineHeight: 1.15, margin: 0 };
  const paragraph: CSSProperties = { margin: 0, lineHeight: 1.6, overflowWrap: "anywhere" };
  const section: CSSProperties = { display: "grid", gap: "0.75rem", padding: "1rem", minWidth: 0 };
  const columns: CSSProperties = {
    display: "grid",
    gridTemplateColumns: mobile ? "1fr" : "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))",
    gap: "0.75rem",
  };
  const panel: CSSProperties = { ...section, border: "1px solid " + palette.ink, background: palette.canvas };
  const title = (value: string) => <h3 style={{ ...heading, fontSize: "1.125rem" }}>{value}</h3>;
  const image = media && (
    <img
      src={media}
      alt={content.heroMediaAlt ?? ""}
      style={{ display: "block", width: "100%", maxHeight: "14rem", objectFit: "contain" }}
    />
  );
  const hero = (dark = false, center = false) => (
    <div
      style={{
        ...section,
        textAlign: center ? "center" : "start",
        background: dark ? palette.ink : palette.canvas,
        color: dark ? "#ffffff" : palette.ink,
        borderTop: "0.35rem solid " + palette.accent,
      }}
    >
      <h2 style={{ ...heading, fontSize: mobile ? "1.65rem" : "2rem" }}>{content.heroHeadline || "Welcome"}</h2>
      <p style={paragraph}>{content.welcomeMessage || content.about}</p>
    </div>
  );
  const highlights = (
    <div style={columns}>
      <section style={panel}>
        {title("Learning opportunities")}
        {programs.length ? (
          programs.map((program, index) => (
            <p key={index} style={paragraph}>
              {program.title}
            </p>
          ))
        ) : (
          <p style={paragraph}>No published learning opportunities yet.</p>
        )}
      </section>
      <section style={panel}>
        {title("Our people")}
        <p style={paragraph}>{content.faculty}</p>
      </section>
      <section style={panel}>
        {title("Our community")}
        <p style={paragraph}>{content.vision || content.about}</p>
      </section>
    </div>
  );
  let home: ReactNode;
  switch (content.designId) {
    case "heritage":
      home = (
        <>
          <div style={columns}>
            {hero()}
            {image}
          </div>
          {highlights}
        </>
      );
      break;
    case "community":
      home = (
        <>
          <div style={columns}>
            {image}
            {hero()}
          </div>
          {highlights}
        </>
      );
      break;
    case "modern":
      home = (
        <div style={columns}>
          <div style={{ ...section, background: palette.ink, color: "#ffffff" }}>
            {title("Explore learning")}
            <p style={paragraph}>{content.faculty}</p>
          </div>
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {hero()}
            {image}
            {highlights}
          </div>
        </div>
      );
      break;
    case "bright-futures":
      home = (
        <>
          {hero(true, true)}
          {image}
          {highlights}
        </>
      );
      break;
    case "summit":
      home = (
        <>
          <div style={{ background: palette.ink, color: "#ffffff" }}>
            {image}
            {hero(true)}
          </div>
          {highlights}
        </>
      );
      break;
    case "classic":
      home = (
        <>
          {hero(false, true)}
          <div style={{ ...section, borderBlock: "0.2rem solid " + palette.accent }}>
            {image}
            <p style={{ ...paragraph, textAlign: "center" }}>{content.vision || content.about}</p>
          </div>
          {highlights}
        </>
      );
      break;
    case "campus":
      home = (
        <>
          <div style={columns}>
            <div>
              {hero()}
              <p style={{ ...paragraph, padding: "1rem" }}>{content.communityStory || content.about}</p>
            </div>
            {image || highlights}
          </div>
          {image && highlights}
        </>
      );
      break;
    default:
      home = (
        <>
          {hero()}
          {image}
          {highlights}
        </>
      );
  }
  const interior: Record<string, ReactNode> = {
    about: (
      <section style={section}>
        {title("About us")}
        <p style={paragraph}>{content.about}</p>
        {content.communityStory && <p style={paragraph}>{content.communityStory}</p>}
        {content.vision && <p style={paragraph}>{content.vision}</p>}
      </section>
    ),
    leadership: (
      <section style={section}>
        {title("Leadership")}
        <div style={panel}>
          <p style={paragraph}>{content.faculty}</p>
          {content.leadershipWelcome && <p style={paragraph}>{content.leadershipWelcome}</p>}
        </div>
      </section>
    ),
    programs: (
      <section style={section}>
        {title("Programs")}
        {programs.length ? (
          programs.map((program, index) => (
            <div key={index} style={panel}>
              {title(program.title)}
              <p style={paragraph}>{program.detail}</p>
              <p style={paragraph}>{program.faculty}</p>
            </div>
          ))
        ) : (
          <p style={paragraph}>No published learning opportunities yet.</p>
        )}
      </section>
    ),
    contact: (
      <section style={section}>
        {title("Contact")}
        <p style={paragraph}>{content.contact}</p>
      </section>
    ),
  };
  return (
    <article
      aria-label="Rendered partner website preview"
      data-website-design={content.designId}
      data-website-palette={palette.id}
      style={{
        maxWidth: mobile ? "20rem" : "100%",
        marginInline: "auto",
        background: palette.canvas,
        color: palette.ink,
        fontFamily: body,
        border: "1px solid " + palette.ink,
        overflowWrap: "anywhere",
      }}
    >
      <header style={{ ...section, background: palette.ink, color: "#ffffff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {content.logoId === "mark" && <img src={exampleOrganizationMark} alt="" width={40} height={40} />}
          <span style={{ ...heading, fontSize: "1.25rem" }}>{content.identity}</span>
        </div>
        <nav aria-label="Website pages" style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
          {pages.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-current={page === item.id ? "page" : undefined}
              onClick={() => onPageChange(item.id)}
              style={{
                fontFamily: body,
                color: "#ffffff",
                background: "transparent",
                border: "1px solid transparent",
                borderBottomColor: page === item.id ? palette.accent : "transparent",
                textDecoration: page === item.id ? "underline" : "none",
                minHeight: "44px",
                padding: "0.25rem 0.5rem",
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>
      <div style={{ ...section, gap: "1rem" }}>{page === "home" ? home : (interior[page] ?? home)}</div>
      {(page === "home" || page === "programs") && events.length > 0 && (
        <section aria-label="Upcoming community events" style={section}>
          <h2 style={heading}>Upcoming community events</h2>
          <div style={columns}>
            {events.map((event) => (
              <article key={event.id} style={panel}>
                {title(event.title)}
                <p style={paragraph}>
                  {event.schedule} · {event.location}
                </p>
                <p style={paragraph}>{event.detail}</p>
                {event.href ? (
                  <a href={event.href} style={{ ...paragraph, color: palette.ink, textDecoration: "underline" }}>
                    {event.registrationLabel}
                  </a>
                ) : (
                  <p style={paragraph}>{event.registrationLabel}</p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
      <footer style={{ ...section, background: palette.ink, color: "#ffffff" }}>
        <p style={paragraph}>{content.contact}</p>
      </footer>
    </article>
  );
}
