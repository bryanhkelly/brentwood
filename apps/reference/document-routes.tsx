import { DocumentPage } from "@becomuna/brentwood";
import { routes } from "./routes";

/** Account help as a public document. The text is fictional reference content. */
export function AccountHelpRoute() {
  return (
    <DocumentPage
      frameId="main-content"
      eyebrow="Help"
      title="Account help"
      subtitle="Signing in, codes and passwords. Fictional reference text."
      updated="December 18, 2026"
      sections={[
        {
          id: "sign-in",
          heading: "Signing in",
          paragraphs: ["Sign in with the email address and password you chose, or ask for a one-time code by email."],
        },
        {
          id: "codes",
          heading: "Email codes",
          paragraphs: ["Codes expire after a short time and work once."],
          items: ["Check your spam or junk folder.", "Ask for a new code if the first one expired."],
        },
        {
          id: "password",
          heading: "Resetting your password",
          paragraphs: ["Choose Forgot password on the sign-in page. We email a code you use to choose a new password."],
        },
      ]}
      related={[{ label: "Account access", href: "#" + routes.accountAccess.path }]}
      back={{ label: "Back to settings", href: "#" + routes.account.path }}
    />
  );
}
