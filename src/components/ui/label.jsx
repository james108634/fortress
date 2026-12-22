/**
 * THE FORTRESS - PRIMITIVE: Label.jsx
 * Location: src/components/ui/Label.jsx
 * Logic: Hardened text indicator block element primitive built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Added break-words to ensure long technical labels don't push off-screen.
 * - MAINNET IDENTITY: Shifted to font-black and uppercase for an architectural fintech feel.
 * - CVT NATIVE: Anchored to the September 2015 production color standards.
 */

"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils"

const labelVariants = cva(
  "text-[10px] font-black uppercase tracking-[0.2em] leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-30 text-slate-400 break-words"
)

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
))
Label.displayName = "Label"

export { Label }