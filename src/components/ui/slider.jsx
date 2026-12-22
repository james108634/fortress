/**
 * THE FORTRESS - PRIMITIVE: Slider.jsx
 * Location: src/components/ui/Slider.jsx
 * Logic: Hardened multi-state range slider built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Locked width to w-full with touch-none to prevent page-slide during use.
 * - MAINNET IDENTITY: Deep-space track with a CVT-blue glowing thumb.
 * - UX PRECISION: Increased thumb hit-box for better mobile ergonomics.
 */

"use client"

import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"
import { cn } from "../../lib/utils"

const Slider = React.forwardRef(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      "relative flex w-full touch-none select-none items-center py-4", 
      className
    )}
    {...props}
  >
    <SliderPrimitive.Track
      className="relative h-2 w-full grow overflow-hidden rounded-full bg-slate-900 border border-white/5 shadow-inner"
    >
      <SliderPrimitive.Range className="absolute h-full bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.4)]" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      className={cn(
        "block h-5 w-5 rounded-full border-2 border-blue-500 bg-[#0a0a0f] shadow-2xl transition-all",
        "hover:scale-110 hover:border-blue-400 active:scale-95",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20",
        "disabled:pointer-events-none disabled:opacity-30"
      )}
    />
  </SliderPrimitive.Root>
))
Slider.displayName = "Slider"

export { Slider }