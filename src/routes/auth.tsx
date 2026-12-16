import { createFileRoute, redirect } from "@tanstack/react-router";

import { AuthPage } from "@/components/AuthPage";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/app", replace: true });
  },
  head: () => ({
    meta: [
      { title: "Sign in — Video Speed Reader" },
      { name: "description", content: "Sign in to your Video Speed Reader account and open your dashboard." },
      { property: "og:title", content: "Sign in — Video Speed Reader" },
      { property: "og:description", content: "Access your Video Speed Reader workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignInRoute,
});

function SignInRoute() {
  return <AuthPage mode="sign-in" />;
}
