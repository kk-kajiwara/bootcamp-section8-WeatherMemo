// apps/frontend/tailwind.config.ts
import type { Config } from "tailwindcss";
import daisyui from "daisyui";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "./node_modules/daisyui/dist/**/*.js"],
  theme: {
    extend: {},
  },
  plugins: [daisyui],
};

export default config;
