/**
 * THE FORTRESS - PRIMITIVE: RadioGroup.jsx
 * Location: src/components/ui/RadioGroup.jsx
 * Logic: Hardened operational check option list module built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Forced shrink-0 and aspect-square to lock the UI grid on mobile.
 * - MAINNET IDENTITY: Deep-space background with glowing CVT-blue active state.
 * - UX STABILITY: Enhanced focus rings for secure selection in high-stakes trading.
 */

"use client"

import * as React from "react"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"
import { Circle } from "lucide-react"
import { cn } from "../../lib/utils"

const RadioGroup = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Root 
      className={cn("grid gap-3", className)} 
      {...props} 
      ref={ref} 
    />
  )
})
RadioGroup.displayName = "RadioGroup"

const RadioGroupItem = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        "aspect-square h-5 w-5 shrink-0 rounded-full border-2 border-slate-700 bg-[#0a0a0f] text-blue-500 shadow-inner transition-all",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f]",
        "disabled:cursor-not-allowed disabled:opacity-30",
        "data-[state=checked]:border-blue-500 data-[state=checked]:bg-blue-600/10",
        className
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
        <Circle className="h-2.5 w-2.5 fill-blue-500 text-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
})
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }