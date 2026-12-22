/**
 * THE FORTRESS - PRIMITIVE: Collapsible.jsx
 * Location: src/components/ui/Collapsible.jsx
 * Logic: Hardened conditional rendering wrapper block built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - ANIMATION STABILITY: Added data-state classes for smooth height transitions.
 * - SCREEN RETENTION: Forced overflow-hidden on content to prevent bleed during expansion.
 * - MAINNET UX: Integrated consistent transition timing for all interactive sections.
 */

"use client"

import * as React from "react"
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible"
import { cn } from "../../lib/utils"

const Collapsible = CollapsiblePrimitive.Root

const CollapsibleTrigger = CollapsiblePrimitive.CollapsibleTrigger

const CollapsibleContent = React.forwardRef(({ className, children, ...props }, ref) => (
  <CollapsiblePrimitive.CollapsibleContent
    ref={ref}
    className={cn(
      "overflow-hidden transition-all data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down",
      className
    )}
    {...props}
  >
    <div className="break-words px-1">
      {children}
    </div>
  </CollapsiblePrimitive.CollapsibleContent>
))
CollapsibleContent.displayName = "CollapsibleContent"

export { Collapsible, CollapsibleTrigger, CollapsibleContent }