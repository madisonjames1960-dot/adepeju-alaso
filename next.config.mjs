/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.PREVIEW ? "export" : undefined,
  images: { unoptimized: true },
  trailingSlash: true,
  assetPrefix: process.env.PREVIEW ? "." : undefined,
};
export default nextConfig;
