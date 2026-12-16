import { AuthPage } from "@/components/AuthPage";
import { PageMeta } from "@/components/PageMeta";

export function SignInPage() {
  return (
    <>
      <PageMeta
        title="Sign in — Video Speed Reader"
        meta={[
          {
            name: "description",
            content: "Sign in to your Video Speed Reader account and open your dashboard.",
          },
          { property: "og:title", content: "Sign in — Video Speed Reader" },
          { property: "og:description", content: "Access your Video Speed Reader workspace." },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "robots", content: "index, follow" },
        ]}
      />
      <AuthPage mode="sign-in" />
    </>
  );
}
