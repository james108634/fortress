/**
 * THE FORTRESS - PRIMITIVE: HoverCard.jsx
 * Location: src/components/ui/HoverCard.jsx
 * Logic: Hardened operational layout tooltips built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Restricted width to viewport-relative units to prevent side-screen bleed.
 * - MAINNET IDENTITY: Integrated high-strength backdrop-blur and deep-space border tints.
 * - CVT NATIVE: Technical font scaling for high-precision asset tooltips.
 */

"use client"

import * as React from "react"
import * as HoverCardPrimitive from "@radix-ui/react-hover-card"
import { cn } from "../../lib/utils"

const HoverCard = HoverCardPrimitive.Root

const HoverCardTrigger = HoverCardPrimitive.Trigger

const HoverCardContent = React.forwardRef(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <HoverCardPrimitive.Content
    ref={ref}
    align={align}
    sideOffset={sideOffset}
    className={cn(
      "z-50 w-72 max-w-[85vw] rounded-2xl border border-white/10 bg-[#0a0a0f]/90 backdrop-blur-xl p-4 text-slate-200 shadow-2xl outline-none overflow-hidden break-words",
      "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    )}
    {...props}
  />
))
HoverCardContent.displayName = "HoverCardContent"

export { HoverCard, HoverCardTrigger, HoverCardContent }
