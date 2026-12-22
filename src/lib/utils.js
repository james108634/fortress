/**
 * THE FORTRESS - HOOK 15: Utility Helpers
 * Location: src/lib/utils.js
 * Logic: Tailwind CSS class merging, context window checking, and financial digit masking.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: 
 * - Standardized class merging with twMerge to prevent style conflicts.
 * - SSR-safe window detection for iframe checks.
 */

import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Merges Tailwind classes without style collisions.
 * Essential for the complex, layered UI of The Fortress.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * PRODUCTION HARDENED: Environment detection.
 * Checks if the app is running inside an iframe (e.g., wallet wrapper or layout preview).
 * Includes a safety check for Server-Side Rendering (SSR).
 */
export const isIframe = typeof window !== 'undefined' 
  ? window.self !== window.top 
  : false;

/**
 * Formats large asset values for display.
 * Ensures clean comma separation across your platform dashboard rows.
 */
export const formatCurrency = (val, decimals = 2) => {
  const num = parseFloat(val);
  if (isNaN(num)) return "0.00";
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};