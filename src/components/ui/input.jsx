/**
 * THE FORTRESS - PRIMITIVE: Input.jsx
 * Location: src/components/ui/Input.jsx
 * Logic: Hardened text and data input cell element primitive with native viewport locks.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Forced 16px font on small screens to stop iOS auto-zoom bleed.
 * - MAINNET IDENTITY: Deep-space background with technical blue focus rings.
 * - CVT NATIVE: Optimized for unavailable valuation precision and tabular-nums.
 */

import * as React from "react"
import { cn } from "../../lib/utils"

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-12 w-full rounded-xl border-2 border-white/10 bg-[#0a0a0f] px-4 py-2 text-[16px] md:text-[13px] font-bold uppercase tracking-tight text-slate-200 shadow-inner transition-all",
        "file:border-0 file:bg-transparent file:text-[11px] file:font-black file:uppercase file:text-blue-400",
        "placeholder:text-slate-600 placeholder:font-medium placeholder:tracking-normal",
        "focus-visible:outline-none focus-visible:border-blue-500/50 focus-visible:ring-4 focus-visible:ring-blue-500/10",
        "disabled:cursor-not-allowed disabled:opacity-30",
        "font-mono tabular-nums", // Ensures financial figures (unavailable) align perfectly
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = "Input"

export { Input }