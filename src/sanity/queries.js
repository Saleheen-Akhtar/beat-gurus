/**
 * Optimized GROQ Queries for Beat Gurus
 * Only projects required fields to keep network payload minimal and fast.
 */

export const SHOWS_QUERY = `*[_type == "show"] | order(order asc, _createdAt asc) {
  _id,
  title,
  subtitle,
  "slug": slug.current,
  duration,
  soundType,
  lineup,
  highlight,
  description,
  longDescription,
  "image": image.asset->url,
  "gallery": gallery[].asset->url,
  order
}`;

export const TESTIMONIALS_QUERY = `*[_type == "testimonial"] | order(order asc, _createdAt asc) {
  _id,
  name,
  role,
  text,
  order
}`;

export const MILESTONES_QUERY = `*[_type == "milestone"] | order(order asc, _createdAt asc) {
  _id,
  title,
  subtitle,
  description,
  tag,
  category,
  size,
  "image": image.asset->url,
  order
}`;

export const INSTRUMENTS_QUERY = `*[_type == "instrument"] | order(order asc, _createdAt asc) {
  _id,
  title,
  subtitle,
  origin,
  role,
  desc,
  sound,
  "image": image.asset->url,
  order
}`;
