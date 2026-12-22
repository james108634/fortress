/**
 * THE FORTRESS - PRIMITIVE: Switch.jsx
 * Location: src/components/ui/Switch.jsx
 * Logic: Hardened binary condition selection toggle built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Locked size with shrink-0 to prevent layout collapse in flex headers.
 * - MAINNET IDENTITY: Deep-space recessed track with a glowing CVT-blue active state.
 * - UX STABILITY: Enhanced focus-ring-offset for high visibility against dark backgrounds.
 */

"use client"

import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"
import { cn } from "../../lib/utils"

const Switch = React.forwardRef(({ className, ...props }, ref) => (
  <SwitchPrimitives.Root
    className={cn(
      "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-all shadow-inner",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f]",
      "disabled:cursor-not-allowed disabled:opacity-30",
      "data-[state=unchecked]:bg-slate-900 data-[state=checked]:bg-blue-600 data-[state=checked]:shadow-[0_0_15px_rgba(37,99,235,0.4)]",
      className
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitives.Thumb
      className={cn(
        "pointer-events-none block h-5 w-5 rounded-full bg-slate-200 shadow-2xl ring-0 transition-transform duration-200 ease-in-out data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0 data-[state=checked]:bg-white"
      )}
    />
  </SwitchPrimitives.Root>
))
Switch.displayName = "Switch"

export { Switch }