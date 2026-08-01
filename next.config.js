import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
export default {
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  outputFileTracingRoot: __dirname,
  webpack(config) {
    config.resolve.alias['@'] = resolve(__dirname, 'src');
    return config;
  },
};
