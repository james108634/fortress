/**
 * THE FORTRESS - PRIMITIVE: ToggleGroup.jsx
 * Location: src/components/ui/ToggleGroup.jsx
 * Logic: Hardened multi-choice option toolbar container built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Flex-wrap and gap-management for tight mobile viewports.
 * - MAINNET IDENTITY: Anchored to CVT-blue active states with technical font weights.
 * - UX STABILITY: Locked context provider for consistent sizing across the group.
 */

"use client"

import * as React from "react"
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group"
import { cn } from "../../lib/utils"
import { toggleVariants } from "./toggle"

const ToggleGroupContext = React.createContext({
  size: "default",
  variant: "default",
})

const ToggleGroup = React.forwardRef(({ className, variant, size, children, ...props }, ref) => (
  <ToggleGroupPrimitive.Root
    ref={ref}
    className={cn(
      "flex items-center justify-center gap-1.5 rounded-xl bg-[#0a0a0f] p-1 border border-white/5", 
      className
    )}
    {...props}
  >
    <ToggleGroupContext.Provider value={{ variant, size }}>
      {children}
    </ToggleGroupContext.Provider>
  </ToggleGroupPrimitive.Root>
))
ToggleGroup.displayName = "ToggleGroup"

const ToggleGroupItem = React.forwardRef(({ className, children, variant, size, ...props }, ref) => {
  const context = React.useContext(ToggleGroupContext)

  return (
    <ToggleGroupPrimitive.Item
      ref={ref}
      className={cn(
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        "rounded-lg text-[10px] font-black uppercase tracking-widest transition-all duration-200",
        "hover:bg-white/5 hover:text-slate-200",
        "data-[state=on]:bg-blue-600/20 data-[state=on]:text-blue-400 data-[state=on]:shadow-[0_0_15px_rgba(59,130,246,0.15)]",
        "focus-visible:ring-2 focus-visible:ring-blue-500/20",
        className
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
})
ToggleGroupItem.displayName = "ToggleGroupItem"

export { ToggleGroup, ToggleGroupItem }
