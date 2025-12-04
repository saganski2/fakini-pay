/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [],
  },
  env: {
    OWN_API_BASE_URL: process.env.OWN_API_BASE_URL,
  },
};

module.exports = nextConfig;
