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
  //
  // PepMed 2026 is over (Sep 17-18 2026), so every page that sold something
  // sends visitors to the "Get notified" section on the homepage instead. The
  // API routes behind them refuse too (src/lib/sales.js). Exact paths only:
  // /register/success (receipts), /store/pickup (the pickup desk) and
  // /lounge/team (waivers) keep working. Temporary, for the same reason as
  // /sponsors: the next congress may want these addresses back.
  async redirects() {
    return [
      { source: '/sponsors', destination: '/', permanent: false },
      { source: '/register', destination: '/#notify', permanent: false },
      { source: '/invite/:path*', destination: '/#notify', permanent: false },
      { source: '/exhibit', destination: '/#notify', permanent: false },
      { source: '/lounge', destination: '/#notify', permanent: false },
      { source: '/store', destination: '/#notify', permanent: false },
    ]
  },
}

export default nextConfig
