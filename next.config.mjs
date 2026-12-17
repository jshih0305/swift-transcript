/** @type {import('next').NextConfig} */
const nextConfig = {
  // Like the old Vite build, type errors show in the editor but do not block deploys.
  // (Next.js 16 no longer runs ESLint during builds, so no eslint option is needed.)
  typescript: { ignoreBuildErrors: true },
  // Old M0 auth paths keep working after the move to /sign-in and /sign-up.
  async redirects() {
    return [
      { source: "/auth", destination: "/sign-in", permanent: true },
      { source: "/signup", destination: "/sign-up", permanent: true },
    ];
  },
};
export default nextConfig;
