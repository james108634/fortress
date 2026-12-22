/**
 * THE FORTRESS - PRIMITIVE: Progress.jsx
 * Location: src/components/ui/Progress.jsx
 * Logic: Hardened visual data bar tracker wrapper engine built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Locked width to w-full with overflow-hidden to prevent container bleed.
 * - MAINNET IDENTITY: Integrated CVT-blue glow and high-contrast background tracks.
 * - CVT NATIVE: Optimized for smooth transaction feedback on the Stellar network.
 */

"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"
import { cn } from "../../lib/utils"

const Progress = React.forwardRef(({ className, value, ...props }, ref) => (
  <ProgressPrimitive.Root
    ref={ref}
    className={cn(
      "relative h-2.5 w-full overflow-hidden rounded-full bg-slate-900 border border-white/5 shadow-inner",
      className
    )}
    {...props}
  >
    <ProgressPrimitive.Indicator
      className="h-full w-full flex-1 bg-blue-600 transition-all duration-500 ease-in-out shadow-[0_0_10px_rgba(37,99,235,0.5)]"
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </ProgressPrimitive.Root>
))
Progress.displayName = "Progress"

export { Progress }