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
  // /sponsors: the next congress may want these addresses back. They used to
  // land on the old home page's sign-up; they land on the poster's now.
  //
  // The root is the first conference's home page and the site is Austin's now,
  // so / goes to the poster. Temporary (307) because /coming-soon is meant to
  // BECOME the root once the design is approved: at that point the poster moves
  // to app/page.js, the old home page goes, and this line comes out. A 308 here
  // would be cached in every visitor's browser and outlive the move.
  async redirects() {
    return [
      { source: '/', destination: '/coming-soon', permanent: false },
      { source: '/sponsors', destination: '/coming-soon', permanent: false },
      { source: '/register', destination: '/coming-soon#notify', permanent: false },
      { source: '/invite/:path*', destination: '/coming-soon#notify', permanent: false },
      { source: '/exhibit', destination: '/coming-soon#notify', permanent: false },
      { source: '/lounge', destination: '/coming-soon#notify', permanent: false },
      { source: '/store', destination: '/coming-soon#notify', permanent: false },
    ]
  },
}

export default nextConfig
