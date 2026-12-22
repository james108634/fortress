/**
 * THE FORTRESS - PRIMITIVE: Tooltip.jsx
 * Location: src/components/ui/Tooltip.jsx
 * Logic: Hardened operational text hover data popover module built over Radix UI primitives.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Viewport-aware max-width to prevent horizontal bleed on mobile.
 * - MAINNET IDENTITY: Deep-space background with backdrop-blur and technical borders.
 * - CVT NATIVE: High-precision typography for unavailable valuation tooltips.
 */

"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { cn } from "../../lib/utils"

const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

const TooltipTrigger = TooltipPrimitive.Trigger

const TooltipContent = React.forwardRef(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 overflow-hidden rounded-lg border border-white/10 bg-[#0a0a0f]/95 backdrop-blur-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest text-blue-400 shadow-2xl animate-in fade-in-0 zoom-in-95",
        "max-w-[280px] break-words md:max-w-xs", // Prevents technical strings from bleeding off-screen
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
))
TooltipContent.displayName = "TooltipContent"

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
