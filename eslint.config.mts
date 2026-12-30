import coreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      ".open-next/**",
      ".wrangler/**",
      ".tmp/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "env.d.ts",
    ],
  },
  ...coreWebVitals,
  ...nextTypescript,
];

export default eslintConfig;
