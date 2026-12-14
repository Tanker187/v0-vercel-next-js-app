/**
 * @fileoverview Tailwind CSS Configuration
 * @author Shannon Joy Fletcher
 *
 * I scoped Tailwind content scanning directly to src/ to eliminate path bloat.
 */
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {}
  },
  plugins: []
};

export default config;
