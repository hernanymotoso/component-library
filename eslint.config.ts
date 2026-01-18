import next from 'eslint-config-next'
import prettier from 'eslint-plugin-prettier'
import eslintTailwindcssBetter from 'eslint-plugin-better-tailwindcss'

const eslintConfig = [
  {
    ignores: ['**/*', '!src/**', 'src/generated/**'],
  },
  ...next,
  {
    ...eslintTailwindcssBetter.configs['recommended'],
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/app/globals.css',
      },
    },
  },
  {
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    plugins: {
      prettier,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      'prettier/prettier': [
        'error',
        {
          endOfLine: 'auto',
        },
      ],
      '@typescript-eslint/no-explicit-any': 'off',
      'react/no-unescaped-entities': 'off',
      '@next/next/no-img-element': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      'react/no-unknown-property': [
        'error',
        {
          ignore: ['css'],
        },
      ],
    },
  },
]

export default eslintConfig
