/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The marketing pages are plain HTML in /public.
  async rewrites() {
    const page = (source) => ({ source, destination: `${source === "/" ? "" : source}/index.html` });
    return {
      beforeFiles: ["/", "/platform", "/safety", "/industries", "/industries/insurance", "/industries/legal",
        "/industries/healthcare", "/industries/finance", "/about", "/contact", "/privacy", "/terms"].map(page),
    };
  },
  async redirects() {
    // Old waitlist URLs may still be shared around — send them somewhere useful.
    return [
      { source: "/register", destination: "/contact", permanent: true },
      { source: "/demo", destination: "/contact", permanent: false },
      { source: "/demo/thanks", destination: "/contact", permanent: false },
      { source: "/welcome", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
