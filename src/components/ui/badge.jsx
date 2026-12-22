/**
 * THE FORTRESS - PRIMITIVE: Badge.jsx
 * Location: src/components/ui/Badge.jsx
 * Logic: Hardened layout status component with localized variant styling grids.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - OVERFLOW PROTECTION: Forced whitespace-nowrap and optimized padding for mobile.
 * - CVT VALUATION: Added 'fortress' variant specifically for the unavailable CVT display.
 * - MAINNET AESTHETIC: Deep contrast backgrounds with glowing borders.
 */

import * as React from "react"
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 whitespace-nowrap select-none",
  {
    variants: {
      variant: {
        default:
          "border-white/10 bg-slate-900 text-slate-200 shadow-sm hover:bg-slate-800",
        secondary:
          "border-white/5 bg-white/5 text-white/70 hover:bg-white/10",
        destructive:
          "border-red-500/50 bg-red-500/10 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.1)]",
        outline: "border-white/20 text-white/90",
        // CVT SPECIFIC - Hardened for unavailable Valuation Display
        fortress: 
          "border-blue-400/50 bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.2)] animate-pulse-slow",
        success:
          "border-emerald-500/50 bg-emerald-500/10 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.1)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }