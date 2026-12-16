import type { User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";

import { useSession } from "@/components/SessionProvider";
import { supabase } from "@/integrations/supabase/client";

const AuthenticatedUserContext = createContext<User | null>(null);

function useVerifiedUser() {
  // undefined = still checking with Supabase, null = signed out.
  const [verifiedUser, setVerifiedUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    let isMounted = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (isMounted) setVerifiedUser(data.user);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return verifiedUser;
}

// Session gate for protected pages: verifies the user with Supabase before any protected UI
// renders, and sends signed-out visitors to the sign-in page.
export function RequireAuth() {
  const verifiedUser = useVerifiedUser();
  const { user: sessionUser, isLoading } = useSession();

  if (verifiedUser === undefined) return null;
  if (!verifiedUser) return <Navigate to="/auth" replace />;
  // Signed out after the page loaded (e.g. in another tab).
  if (!isLoading && !sessionUser) return <Navigate to="/auth" replace />;

  return (
    <AuthenticatedUserContext.Provider value={sessionUser ?? verifiedUser}>
      <Outlet />
    </AuthenticatedUserContext.Provider>
  );
}

// Public auth screens: signed-in visitors go straight to the dashboard.
export function GuestOnly() {
  const verifiedUser = useVerifiedUser();

  if (verifiedUser === undefined) return null;
  if (verifiedUser) return <Navigate to="/app" replace />;

  return <Outlet />;
}

export function useAuthenticatedUser() {
  const user = useContext(AuthenticatedUserContext);
  if (!user) throw new Error("useAuthenticatedUser must be used inside RequireAuth");
  return user;
}
