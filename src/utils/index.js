/**
 * THE FORTRESS - UTILS: createPageUrl.js
 * Location: src/utils/createPageUrl.js
 * Logic: Converts a string into a clean, URL-friendly slug with Unicode normalization.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SANITIZATION ENFORCEMENT: Strips non-alphanumeric signatures to prevent URL parameter manipulation.
 * - UNICODE NORMALIZATION: Flattens accented characters to preserve route matching across environments.
 */

/**
 * Converts a string into a URL-friendly slug.
 * Example: "The Fortress: Sovereign Edition!" -> "/the-fortress-sovereign-edition"
 */
export function createPageUrl(pageName) {
  if (!pageName || typeof pageName !== 'string') return "/";

  const slug = pageName
    .toLowerCase()                           // 1. Lowercase
    .normalize('NFD')                        // 2. Remove accents (e.g. é -> e)
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')           // 3. Remove non-alphanumeric (except space/hyphen)
    .trim()                                  // 4. Trim ends
    .replace(/[\s-]+/g, '-')                 // 5. Replace spaces/multiple hyphens with one hyphen
    .replace(/^-+|-+$/g, '');                // 6. Remove leading/trailing hyphens

  return `/${slug}`;
}