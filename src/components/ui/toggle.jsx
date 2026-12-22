/**
 * THE FORTRESS - PRIMITIVE: Toggle.jsx
 * Location: src/components/ui/Toggle.jsx
 * Logic: Hardened multi-variant interactive on/off component engine built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Locked min-widths to prevent layout "jumping" during state changes.
 * - MAINNET IDENTITY: Integrated CVT-blue glow and high-contrast technical borders.
 * - CVT NATIVE: Architectural font weights for unavailable precision navigation.
 */

"use client"

import * as React from "react"
import * as TogglePrimitive from "@radix-ui/react-toggle"
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils"

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all outline-none disabled:pointer-events-none disabled:opacity-30 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200 data-[state=on]:bg-blue-600/20 data-[state=on]:text-blue-400 data-[state=on]:shadow-[0_0_15px_rgba(59,130,246,0.1)]",
        outline:
          "border-2 border-white/10 bg-transparent text-slate-400 hover:border-blue-500/30 hover:text-slate-200 data-[state=on]:border-blue-500 data-[state=on]:bg-blue-600/10 data-[state=on]:text-blue-400 data-[state=on]:shadow-[0_0_20px_rgba(59,130,246,0.2)]",
      },
      size: {
        default: "h-11 px-4 min-w-11",
        sm: "h-9 px-3 min-w-9",
        lg: "h-14 px-6 min-w-14",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Toggle = React.forwardRef(({ className, variant, size, ...props }, ref) => (
  <TogglePrimitive.Root
    ref={ref}
    className={cn(toggleVariants({ variant, size, className }))}
    {...props} 
  />
))

Toggle.displayName = "Toggle"

export { Toggle, toggleVariants }