/**
 * THE FORTRESS - PRIMITIVE: Separator.jsx
 * Location: src/components/ui/Separator.jsx
 * Logic: Hardened minimalist layout divider element built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Locked horizontal width to w-full to prevent layout breakage.
 * - MAINNET IDENTITY: Subtle white/5 aesthetic for technical data grouping.
 * - CVT NATIVE: Minimalist footprint to allow unavailable valuation data to breathe.
 */

"use client"

import * as React from "react"
import * as SeparatorPrimitive from "@radix-ui/react-separator"
import { cn } from "../../lib/utils"

const Separator = React.forwardRef((
  { className, orientation = "horizontal", decorative = true, ...props },
  ref
) => (
  <SeparatorPrimitive.Root
    ref={ref}
    decorative={decorative}
    orientation={orientation}
    className={cn(
      "shrink-0 bg-white/5", // Matches the "Fortress" deep-space aesthetic
      orientation === "horizontal" ? "h-[1px] w-full" : "h-auto self-stretch w-[1px] min-h-[1rem]",
      className
    )}
    {...props}
  />
))
Separator.displayName = "Separator"

export { Separator }
