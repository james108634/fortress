/**
 * THE FORTRESS - PRIMITIVE: Checkbox.jsx
 * Location: src/components/ui/Checkbox.jsx
 * Logic: Hardened interactive selection primitive built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - LAYOUT LOCK: Forced shrink-0 to prevent component collapse in dense flex rows.
 * - MAINNET AESTHETIC: High-contrast border and CVT-blue active state.
 * - INTERACTIVE FEEDBACK: Enhanced focus rings for secure transaction confirmation.
 */

"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"
import { cn } from "../../lib/utils"

const Checkbox = React.forwardRef(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-5 w-5 shrink-0 rounded-md border-2 border-slate-700 bg-[#0a0a0f] shadow-inner transition-all",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f]",
      "disabled:cursor-not-allowed disabled:opacity-30",
      "data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-500 data-[state=checked]:text-white",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className={cn("flex items-center justify-center text-current")}>
      <Check className="h-3.5 w-3.5 stroke-[4]" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = "Checkbox"

export { Checkbox }