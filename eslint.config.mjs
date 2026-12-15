import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      'build/**',
      '.react-router/**',
      'backend/**',
      'tools/**',
      'scaffold/**',
    ],
  },
  ...tseslint.configs.recommended,
  {
    files: ['app/modules/**/*.ts', 'app/routes/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.name='createElement'], CallExpression[callee.property.name='createElement']",
          message: 'Pakai blok builder dari ~/components/core atau fitur terkait, jangan createElement di routes/ atau modules/.',
        },
      ],
    },
  },
  {
    files: ['app/modules/**/*.tsx', 'app/routes/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program',
          message: 'Di routes/ dan modules/ hanya boleh file .ts. Komponen TSX wajib ditaruh di components/**/ui/.',
        },
      ],
    },
  },
  {
    files: ['app/builder/**/*.ts'],
    ignores: ['app/builder/index.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['~/components/*', '~/modules/*', '~/server/*'],
              message: 'builder/ adalah mesin murni dan dilarang mengimpor dari components/, modules/, atau server/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['app/components/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['~/components/shared*', '~/components/features*', '~/modules/*', '~/server/*'],
              message: 'components/core/ hanya boleh mengimpor dari ~/builder/* dan folder core/ sendiri.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['app/components/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['~/components/features*', '~/modules/*', '~/server/*'],
              message: 'components/shared/ hanya boleh mengimpor dari ~/builder/* dan ~/components/core.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['app/components/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['~/server/*', '~/builder/api*', '~/builder/auth*', '~/builder/action*'],
              message: 'components/features/ dilarang mengimpor helper khusus server.',
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      'app/components/features/invitation/**/*.{ts,tsx}',
      'app/components/features/rsvp/**/*.{ts,tsx}',
      'app/components/features/wishes/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '~/components/features/invitation-dashboard*',
                '~/components/features/glow*',
                '~/components/features/erp*',
              ],
              message: 'Dilarang cross-import antar folder di components/features/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['app/components/features/invitation/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '~/components/features/rsvp*',
                '~/components/features/wishes*',
                '~/components/features/invitation-dashboard*',
              ],
              message: 'Dilarang cross-import antar folder di components/features/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['app/components/features/rsvp/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '~/components/features/invitation*',
                '~/components/features/wishes*',
              ],
              message: 'Dilarang cross-import antar folder di components/features/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['app/components/features/wishes/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '~/components/features/invitation*',
                '~/components/features/rsvp*',
              ],
              message: 'Dilarang cross-import antar folder di components/features/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      'app/components/features/catalog/**/*.{ts,tsx}',
      'app/components/features/invitation-dashboard/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '~/components/features/invitation',
                '~/components/features/invitation/*',
                '~/components/features/rsvp*',
                '~/components/features/wishes*',
                '~/components/features/dashboard*',
                '~/components/features/glow*',
                '~/components/features/erp*',
              ],
              message: 'Dilarang cross-import antar folder di components/features/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['app/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['~/builder/api*', '~/builder/auth*', '~/builder/action*', '~/server/*'],
              message: 'api.ts, auth.ts, action.ts, dan server/ hanya boleh diimpor dari modules/*/server.ts atau route resource.',
            },
          ],
        },
      ],
    },
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
);
