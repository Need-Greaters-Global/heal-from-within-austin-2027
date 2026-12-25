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
  // API routes behind them refuse too (src/lib/sales.js). The rest of that
  // conference's pages (its app, PepCheck, the pickup and waiver desks, the
  // receipts) go to the front page: they still run on its own site,
  // congress2026.pepmed.org, and here they only showed its name. Temporary,
  // for the same reason as /sponsors: Austin may want these addresses back. They used to
  // land on the old home page's sign-up; they land on the poster's now.
  //
  // The root is the first conference's home page and the site is Austin's now,
  // so / goes to the poster. Temporary (307) because /coming-soon is meant to
  // BECOME the root once the design is approved: at that point the poster moves
  // to app/page.js, the old home page goes, and this line comes out. A 308 here
  // would be cached in every visitor's browser and outlive the move.
  // /register is not in the list: the page sends people to the sign-up itself
  // while registration is closed (src/app/register/page.js).
  async redirects() {
    return [
      { source: '/', destination: '/coming-soon', permanent: false },
      { source: '/sponsors', destination: '/coming-soon', permanent: false },
      { source: '/invite/:path*', destination: '/coming-soon#notify', permanent: false },
      { source: '/exhibit', destination: '/coming-soon#notify', permanent: false },
      { source: '/lounge', destination: '/coming-soon#notify', permanent: false },
      { source: '/store', destination: '/coming-soon#notify', permanent: false },
      { source: '/s/:slug', destination: '/coming-soon#notify', permanent: false },
      { source: '/register/success', destination: '/coming-soon', permanent: false },
      { source: '/sponsors/thank-you', destination: '/coming-soon', permanent: false },
      { source: '/store/pickup', destination: '/coming-soon', permanent: false },
      { source: '/lounge/team', destination: '/coming-soon', permanent: false },
      { source: '/app', destination: '/coming-soon', permanent: false },
      { source: '/pepcheck/:path*', destination: '/coming-soon', permanent: false },
      { source: '/offsite-demo', destination: '/coming-soon', permanent: false },
    ]
  },
}

export default nextConfig
