import { sanityClient, isSanityConfigured, urlFor } from './client';
import { SHOWS_QUERY, TESTIMONIALS_QUERY, MILESTONES_QUERY, INSTRUMENTS_QUERY } from './queries';
import { showTypes as staticShows } from '../data/showData';

// Simple in-memory cache to guarantee zero redundant network round-trips
const cache = new Map();

async function cachedFetch(key, query, fallbackData) {
  if (!isSanityConfigured || !sanityClient) {
    return fallbackData;
  }

  if (cache.has(key)) {
    return cache.get(key);
  }

  try {
    const data = await sanityClient.fetch(query);
    if (Array.isArray(data) && data.length > 0) {
      cache.set(key, data);
      return data;
    }
    return fallbackData;
  } catch (error) {
    console.warn(`[Sanity] Failed to fetch ${key}, falling back to static data:`, error.message);
    return fallbackData;
  }
}

/**
 * Fetch Show Types (Fusion shows, Drum circles, etc.)
 */
export async function getShows() {
  const result = await cachedFetch('shows', SHOWS_QUERY, staticShows);
  // Normalize fields between Sanity schema and frontend expectation
  return result.map((item, index) => ({
    id: item.slug || item.id || `show-${index}`,
    slug: item.slug || item.id,
    title: item.title,
    cardDescription: item.description || item.cardDescription,
    fullDescription: item.longDescription || item.fullDescription || item.description || item.cardDescription,
    heroImage: item.image || item.heroImage,
    mediaLink: item.mediaLink || '',
    align: index % 2 === 0 ? 'left' : 'right',
    duration: item.duration || '45-90 minutes',
    idealFor: item.idealFor || '',
    highlights: item.highlights || [],
    gallery: Array.isArray(item.gallery) && item.gallery.length > 0 ? item.gallery : (item.gallery || []),
    faqs: item.faqs || []
  }));
}

/**
 * Fetch Client Testimonials
 */
export async function getTestimonials(fallbackTestimonials = []) {
  const result = await cachedFetch('testimonials', TESTIMONIALS_QUERY, fallbackTestimonials);
  return result.map((t) => ({
    name: t.name,
    role: t.role,
    text: t.text
  }));
}

/**
 * Fetch Milestones & Achievements
 */
export async function getMilestones(fallbackMilestones = []) {
  const result = await cachedFetch('milestones', MILESTONES_QUERY, fallbackMilestones);
  return result;
}

/**
 * Fetch Instruments
 */
export async function getInstruments(fallbackInstruments = []) {
  const result = await cachedFetch('instruments', INSTRUMENTS_QUERY, fallbackInstruments);
  return result;
}

export { urlFor };
