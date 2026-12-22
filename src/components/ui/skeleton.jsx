/**
 * THE FORTRESS - PRIMITIVE: Skeleton.jsx
 * Location: src/components/ui/Skeleton.jsx
 * Logic: Hardened minimalist layout loading placeholder with native structural dampening.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - LAYOUT STABILITY: Locked rounding and background to prevent layout shift during mainnet data fetching.
 * - MAINNET IDENTITY: Subtler white/5 pulse to match the "Fortress" deep-space aesthetic.
 * - CVT NATIVE: Minimalist footprint for high-density financial data placeholders.
 */

import { cn } from "../../lib/utils"

function Skeleton({
  className,
  ...props
}) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-white/5", // Subtle, professional technical pulse
        "border border-white/5 shadow-inner",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }