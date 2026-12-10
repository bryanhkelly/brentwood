import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import globals from "globals";

// Correctness and accessibility checks. Formatting is Prettier's job, not ESLint's.
export default tseslint.config(
  { ignores: ["dist", "apps/reference/dist", "storybook-static", "artifacts", "node_modules", "**/*.d.mts"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { "react-hooks": reactHooks, "jsx-a11y": jsxA11y },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      // Labels may wrap the design system's own controls, which render native inputs.
      "jsx-a11y/label-has-associated-control": [
        "error",
        {
          controlComponents: ["Checkbox", "Radio", "Switch", "Input", "Select", "Textarea"],
          assert: "either",
          depth: 3,
        },
      ],
      // The plugin's recommended set, including the React Compiler rules.
      ...reactHooks.configs.flat.recommended.rules,
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
    },
  },
  {
    files: ["**/*.{js,mjs}"],
    // Verification scripts also run code inside the page (page.evaluate), so both sets apply.
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
);
