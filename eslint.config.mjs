import tseslint from "typescript-eslint";

export default [
  { ignores: ["**/dist/**", "**/.next/**", "**/next-env.d.ts"] },
  ...tseslint.configs.recommended,
  {
    files: ["apps/**/*.{ts,tsx}", "libs/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/apps/**",
                "**/api/src/**",
                "**/web/app/**",
                "**/mobile/App*",
              ],
              message: "Use shared libraries for cross-project imports.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "apps/web/**/*.{ts,tsx}",
      "apps/mobile/**/*.{ts,tsx}",
      "libs/**/*.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/apps/**",
                "**/api/src/**",
                "**/web/app/**",
                "**/mobile/App*",
                "pg",
                "@nestjs/*",
                "node:*",
              ],
              message:
                "Keep app internals and backend dependencies out of shared and client code.",
            },
          ],
        },
      ],
    },
  },
];
