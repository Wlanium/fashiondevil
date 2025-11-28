import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  // Saleor GraphQL Schema URL
  schema: process.env.NEXT_PUBLIC_SALEOR_API_URL || 'https://shop.fashiondevil.de/graphql/',

  // Where to find GraphQL operations
  documents: ['src/**/*.{ts,tsx}'],

  // Generate to this location
  generates: {
    // Generate types and hooks
    'src/lib/generated/graphql.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typescript-react-apollo',
      ],
      config: {
        // Use React hooks
        withHooks: true,
        withHOC: false,
        withComponent: false,

        // Better naming
        dedupeOperationSuffix: true,
        omitOperationSuffix: false,

        // Avoid using 'any'
        strictScalars: true,
        scalars: {
          DateTime: 'string',
          Date: 'string',
          Decimal: 'number',
          PositiveDecimal: 'number',
          JSONString: 'string',
          UUID: 'string',
          WeightScalar: 'number',
          JSON: 'Record<string, unknown>',
          GenericScalar: 'unknown',
        },

        // Export fragment types
        exportFragmentSpreadSubTypes: true,

        // Skip generating __typename for cleaner types
        skipTypename: false,

        // Use const enums for better tree-shaking
        enumsAsConst: true,

        // Don't add __typename to fragment spreads
        nonOptionalTypename: false,

        // Apollo Client specific
        apolloClientVersion: 3,
      },
    },

    // Generate schema types separately (useful for introspection)
    'src/lib/generated/schema.ts': {
      plugins: ['typescript'],
      config: {
        onlyOperationTypes: false,
        enumsAsConst: true,
      },
    },
  },

  // Ignore certain files
  ignoreNoDocuments: true,

  // Hooks for before/after generation
  hooks: {
    afterAllFileWrite: ['prettier --write'],
  },
};

export default config;
