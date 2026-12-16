import { AuthPage } from "@/components/AuthPage";
import { PageMeta } from "@/components/PageMeta";

export function SignUpPage() {
  return (
    <>
      <PageMeta
        title="Create your account — Video Speed Reader"
        meta={[
          {
            name: "description",
            content: "Create a Video Speed Reader account with your email and password.",
          },
          { property: "og:title", content: "Create your account — Video Speed Reader" },
          {
            property: "og:description",
            content: "Start turning long-form video into clean, usable transcripts.",
          },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "robots", content: "index, follow" },
        ]}
      />
      <AuthPage mode="sign-up" />
    </>
  );
}
