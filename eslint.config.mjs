import ts from "typescript-eslint";
export default [
  { ignores: ["**/dist/**", "**/node_modules/**"] },
  ...ts.configs.recommended,
  {
    files: ["**/*.ts"],
    rules: {
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-expect-error": true },
      ],
      "@typescript-eslint/no-non-null-assertion": "error",
    },
  },
  {
    files: ["**/src/**/*.ts"],
    languageOptions: { parserOptions: { projectService: true } },
    rules: Object.fromEntries(
      [
        "no-floating-promises",
        "no-unsafe-assignment",
        "no-unsafe-call",
        "no-unsafe-member-access",
        "no-unsafe-return",
        "no-unsafe-argument",
        "switch-exhaustiveness-check",
      ].map((name) => ["@typescript-eslint/" + name, "error"]),
    ),
  },
];
