import nextConfig from 'eslint-config-next';

const config = [
  ...nextConfig,
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'artifacts/**',
      // Bundle PDF.js adalah vendor third-party; jangan dilint sebagai source.
      'public/pdfjs/**',
    ],
  },
];

export default config;
