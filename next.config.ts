/**
 * @fileoverview Next.js Configuration
 * @author Shannon Joy Fletcher
 *
 * I configured strict image optimization fallbacks and scoped output file tracing
 * so deployments stay fast and deterministic on Vercel.
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  images: {
    unoptimized: true
  }
};

export default nextConfig;
