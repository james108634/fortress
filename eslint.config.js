import globals from "globals";
import pluginJs from "@eslint/js";
import pluginReact from "eslint-plugin-react";
import pluginReactHooks from "eslint-plugin-react-hooks";
import pluginUnusedImports from "eslint-plugin-unused-imports";

/**
 * THE FORTRESS - CODE AUDIT ENGINE: eslint.config.js
 * Logic: Static analysis & Bundle Optimization.
 * Strategy: Strict enforcement for Page/Component logic; permissive for UI primitives.
 */

export default [
  {
    files: [
      "src/components/**/*.{js,mjs,cjs,jsx}",
      "src/pages/**/*.{js,mjs,cjs,jsx}",
      "src/Layout.jsx",
      "src/App.jsx"
    ],
    // We ignore Shadcn UI primitives to avoid linting conflicts with third-party code
    ignores: ["src/lib/**/*", "src/components/ui/**/*"],
    
    ...pluginJs.configs.recommended,
    ...pluginReact.configs.flat.recommended,
    
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    
    settings: {
      react: {
        version: "detect",
      },
    },
    
    plugins: {
      react: pluginReact,
      "react-hooks": pluginReactHooks,
      "unused-imports": pluginUnusedImports,
    },
    
    rules: {
      // 1. Cleaner Bundles: Automatically flag and remove unused imports
      "no-unused-vars": "off",
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],

      // 2. React Logic Hardening
      "react/prop-types": "off", // Disabled for high-speed solo development
      "react/react-in-jsx-scope": "off", // Vite 4+ standard
      "react/jsx-uses-vars": "error",
      
      // 3. Shadcn/Radix Specific reconciliations
      "react/no-unknown-property": [
        "error",
        { ignore: ["cmdk-input-wrapper", "toast-close"] },
      ],
      
      // 4. Hook Integrity: Essential for Soroban data fetching stability
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
];