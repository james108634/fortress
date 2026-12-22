/**
 * THE FORTRESS - PRIMITIVE: Popover.jsx
 * Location: src/components/ui/Popover.jsx
 * Logic: Hardened conditional context popup block element built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Locked width to 95vw max to prevent horizontal bleed on mobile.
 * - MAINNET IDENTITY: Deep-space background with backdrop-blur-2xl for data clarity.
 * - CVT NATIVE: Technical font scaling for high-precision unavailable valuation tooltips.
 */

"use client"

import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import { cn } from "../../lib/utils"

const Popover = PopoverPrimitive.Root

const PopoverTrigger = PopoverPrimitive.Trigger

const PopoverAnchor = PopoverPrimitive.Anchor

const PopoverContent = React.forwardRef(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-80 max-w-[95vw] rounded-2xl border border-white/10 bg-[#0a0a0f]/95 backdrop-blur-2xl p-4 text-slate-200 shadow-2xl outline-none overflow-hidden break-words",
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
))
PopoverContent.displayName = "PopoverContent"

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor }
