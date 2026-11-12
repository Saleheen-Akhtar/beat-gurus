import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID || '';
const dataset = import.meta.env.VITE_SANITY_DATASET || 'production';
const apiVersion = import.meta.env.VITE_SANITY_API_VERSION || '2024-03-01';

export const isSanityConfigured = Boolean(projectId && projectId.trim() !== '');

// Highly optimized client using Sanity's Edge CDN for cached sub-50ms responses
export const sanityClient = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true, // Edge CDN caching for fast global read performance
      perspective: 'published',
    })
  : null;

// Dynamic Image URL builder with auto-format (WebP/AVIF) and quality optimization
const builder = sanityClient ? imageUrlBuilder(sanityClient) : null;

/**
 * Optimized image URL generator
 * @param {any} source - Sanity image object or reference
 * @returns Image URL builder instance
 */
export const urlFor = (source) => {
  if (!builder || !source) return null;
  return builder.image(source).auto('format').quality(85);
};
