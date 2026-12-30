import ts from "typescript-eslint";

export default [
  {
    ignores: [
      "dist/**",
      "backups/**",
      "wasm/build/**",
      "test-results/**",
      "playwright-report/**",
    ],
  },
  ...ts.configs.recommended,
  {
    rules: {
      eqeqeq: "error",
      "no-debugger": "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-constant-binary-expression": "error",
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "prefer-const": "error",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}", "tests/**/*.ts", "config/**/*.ts"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname + "/..",
      },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
];
