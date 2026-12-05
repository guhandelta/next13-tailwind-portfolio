/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: __dirname },
  reactStrictMode: false,
  async headers() {
    // Crawlers should receive this header even when the launch flag returns a 404.
    return [{
      source: '/ledger-room',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    }]
  },
}

module.exports = nextConfig
