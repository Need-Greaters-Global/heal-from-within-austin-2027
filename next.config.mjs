/** @type {import('next').NextConfig} */
const nextConfig = {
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
