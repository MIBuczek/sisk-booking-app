import {configs, plugins} from 'eslint-config-airbnb-extended';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

export default [
   {
      name: 'sisk/ignores',
      ignores: [
         'build/**',
         'dist/**',
         'public/**',
         'eslint.config.mjs',
         'src/react-app-env.d.ts',
         'src/serviceWorker.ts',
         'src/setupTests.js',
         'src/reportWebVitals.js'
      ]
   },
   plugins.importX,
   plugins.stylistic,
   plugins.react,
   plugins.reactA11y,
   plugins.reactHooks,
   plugins.typescriptEslint,
   ...configs.base.recommended,
   ...configs.base.typescript,
   ...configs.react.recommended,
   ...configs.react.typescript,
   {
      name: 'sisk/rules',
      rules: {
         'no-unused-vars': 'off',
         'no-underscore-dangle': 'off',
         'no-case-declarations': 'off',
         'max-len': [
            'warn',
            {
               code: 100,
               tabWidth: 3,
               ignoreStrings: true,
               ignoreTemplateLiterals: true,
               ignoreComments: true
            }
         ],
         'import-x/no-cycle': 'off',
         'import-x/prefer-default-export': 'off',
         'import-x/no-extraneous-dependencies': [
            'error',
            {
               devDependencies: [
                  '**/*.test.js',
                  '**/*.test.jsx',
                  '**/*.test.ts',
                  '**/*.test.tsx',
                  'src/tests/**/*'
               ]
            }
         ],
         'react/jsx-key': 'error',
         'react/jsx-no-useless-fragment': 'off',
         'react/require-default-props': 'off',
         'react/jsx-curly-brace-presence': 'off',
         'react/jsx-props-no-spreading': 'off',
         'react/jsx-boolean-value': 'off',
         'react/prop-types': 'off',
         'react/no-unescaped-entities': 'off',
         'react/jsx-one-expression-per-line': 'off',
         'react/jsx-wrap-multilines': 'off',
         'react/destructuring-assignment': 'off',
         'react/function-component-definition': ['error', {namedComponents: 'arrow-function'}],
         'react-hooks/exhaustive-deps': 'off',
         'jsx-a11y/control-has-associated-label': 'off',
         '@typescript-eslint/no-use-before-define': 'off',
         '@typescript-eslint/default-param-last': 'off',
         '@typescript-eslint/naming-convention': 'off',
         '@typescript-eslint/no-explicit-any': ['error', {ignoreRestArgs: true}],
         '@typescript-eslint/no-unused-vars': ['warn', {vars: 'all', args: 'none'}],
         '@typescript-eslint/no-empty-object-type': [
            'error',
            {allowInterfaces: 'with-single-extends'}
         ],

         // Rules enabled by airbnb-extended's type-checked preset that the
         // previous airbnb-typescript setup did not enforce. Adopting them is a
         // code refactor, tracked in #91.
         '@typescript-eslint/array-type': 'off',
         '@typescript-eslint/consistent-indexed-object-style': 'off',
         '@typescript-eslint/consistent-type-definitions': 'off',
         '@typescript-eslint/no-inferrable-types': 'off',
         '@typescript-eslint/no-unnecessary-template-expression': 'off',
         '@typescript-eslint/no-unnecessary-type-arguments': 'off',
         '@typescript-eslint/no-unnecessary-type-assertion': 'off',
         '@typescript-eslint/no-unsafe-enum-comparison': 'off',
         '@typescript-eslint/prefer-function-type': 'off',
         'react-hooks/incompatible-library': 'off',
         'react-hooks/set-state-in-effect': 'off',
         'react-hooks/use-memo': 'off'
      }
   },
   prettierRecommended
];
