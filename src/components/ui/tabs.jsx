/**
 * THE FORTRESS - PRIMITIVE: Tabs.jsx
 * Location: src/components/ui/Tabs.jsx
 * Logic: Hardened operational interface content panel switcher built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Horizontal scrolling for TabLists to prevent mobile layout bleed.
 * - MAINNET IDENTITY: Deep-space track with technical CVT-blue active indicators.
 * - CVT NATIVE: High-contrast typography for unavailable valuation clarity.
 */

"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { cn } from "../../lib/utils"

const Tabs = TabsPrimitive.Root

const TabsList = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "inline-flex h-12 items-center justify-start rounded-xl bg-[#0a0a0f] border border-white/5 p-1 text-slate-500 overflow-x-auto no-scrollbar max-w-full",
      className
    )}
    {...props} 
  />
))
TabsList.displayName = "TabsList"

const TabsTrigger = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-[11px] font-black uppercase tracking-widest transition-all outline-none",
      "hover:text-slate-200",
      "focus-visible:ring-2 focus-visible:ring-blue-500/20",
      "disabled:pointer-events-none disabled:opacity-30",
      "data-[state=active]:bg-blue-600/10 data-[state=active]:text-blue-400 data-[state=active]:shadow-[0_0_15px_rgba(59,130,246,0.1)]",
      "relative after:absolute after:bottom-0 after:left-1/2 after:h-[2px] after:w-0 after:-translate-x-1/2 after:bg-blue-500 after:transition-all data-[state=active]:after:w-1/2",
      className
    )}
    {...props} 
  />
))
TabsTrigger.displayName = "TabsTrigger"

const TabsContent = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-4 ring-offset-[#0a0a0f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 rounded-xl",
      className
    )}
    {...props} 
  />
))
TabsContent.displayName = "TabsContent"

export { Tabs, TabsList, TabsTrigger, TabsContent }