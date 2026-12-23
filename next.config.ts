// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   experimental: {
//     optimizeCss: true, // This enables CSS inlining via Critters during build
//   },
//   // You can keep other config options here
// };

// export default nextConfig;



import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image Optimization — tuned to stay inside Vercel's free-tier image budget.
  //
  // Vercel bills every distinct (source image x width x format) as a transformation + cache
  // write, and every request that reaches the image cache as a cache read. So:
  //  - webp only: avif doubled the variants (each browser capability = its own cache entry);
  //  - 4 device widths + 4 small widths instead of 14: fewer distinct variants per image;
  //  - minimumCacheTTL 1y: a transformed variant is not re-generated/re-written;
  //  - `dangerouslyAllowSVG` REMOVED: with it on, Next routes every .svg through /_next/image
  //    (a billable passthrough, including the multi-MB carousel/marquee SVGs). With it off,
  //    SVGs are served as-is from the CDN and never touch the optimizer.
  // Tiny logos additionally use `unoptimized` at the call site (NavBar, Footer, page headers).
  images: {
    formats: ['image/webp'],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [64, 128, 256, 384],
    minimumCacheTTL: 31536000,
  },

  // Long-lived caching for static files in /public (never /_next, which Next versions itself).
  // Browser: 1 day then revalidate in the background for a week; CDN: 1 year (a new deploy
  // purges it). Keeps repeat visits off the origin/edge without pinning stale art for weeks.
  async headers() {
    return [
      {
        source: '/:path((?!_next/).*\\.(?:svg|jpg|jpeg|png|gif|webp|avif|ico))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },

  // THIS IS WHERE modularizeImports GOES
  modularizeImports: {
    'lucide-react': {
      transform: 'lucide-react/dist/esm/icons/{{kebabCase member}}',
    },
    'react-icons/fa': {
      transform: 'react-icons/fa/{{member}}',
    },
    '@tabler/icons-react': {
      transform: '@tabler/icons-react/dist/esm/icons/{{kebabCase member}}',
    },
  },

  // Production Optimizations
  compress: true,
  poweredByHeader: false,

  // Remove console logs in production
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  // Experimental Features
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      'framer-motion',
      'lucide-react',
      'react-icons',
      '@tabler/icons-react'
    ],
  },

  // Webpack optimizations
  webpack: (config, { isServer }) => {
    // pdfjs tries to import the `canvas` npm package for server-side rendering;
    // aliasing it to false prevents the import from failing in the browser bundle.
    config.resolve.alias.canvas = false;

    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          default: false,
          vendors: false,
          vendor: {
            name: 'vendor',
            chunks: 'all',
            test: /node_modules/,
            priority: 20,
          },
          common: {
            name: 'common',
            minChunks: 2,
            chunks: 'all',
            priority: 10,
            reuseExistingChunk: true,
            enforce: true,
          },
        },
      };
    }
    return config;
  },
};

export default nextConfig;