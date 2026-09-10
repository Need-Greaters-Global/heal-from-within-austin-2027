/** @type {import('next').NextConfig} */
const nextConfig = {
  // The parent folder carries a stray, empty package-lock.json, and without
  // this Next picks it as the workspace root. On Windows that made Turbopack
  // try to junction node_modules/pg from the wrong place, panic, and answer
  // 500 from every route that touches the database.
  turbopack: {
    root: import.meta.dirname,
  },

  // Sponsorship is off the public site (client request). The page and its API
  // routes stay in the tree so it can be turned back on by deleting this
  // redirect. Temporary (307) so browsers don't cache it.
  async redirects() {
    return [
      { source: '/sponsors', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
