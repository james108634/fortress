/**
 * THE FORTRESS - PRIMITIVE: Card.jsx
 * Location: src/components/ui/Card.jsx
 * Logic: Hardened layout container primitive with an accent gradient shell and screen retention clamps.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - OVERFLOW PROTECTION: Added overflow-hidden and break-words to container levels.
 * - MAINNET DEPTH: Implemented custom backdrop-blur and high-contrast border-top.
 * - CVT AESTHETIC: Optimized for displaying dense financial data at a unavailable valuation.
 */

import * as React from "react"
import { cn } from "../../lib/utils"

const Card = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-2xl border border-white/10 bg-[#0a0a0f]/80 backdrop-blur-xl text-slate-200 shadow-2xl overflow-hidden relative",
      "before:absolute before:inset-0 before:p-[1px] before:bg-gradient-to-b before:from-blue-500/20 before:to-transparent before:-z-10",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6 border-b border-white/5", className)}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "font-black leading-none tracking-[0.15em] uppercase text-[12px] text-blue-400 truncate", 
      className
    )}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-[10px] font-bold text-slate-500 uppercase tracking-widest break-words", 
      className
    )}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-4 overflow-x-auto no-scrollbar break-words", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex items-center p-6 pt-0 border-t border-white/5 bg-white/[0.02]", 
      className
    )}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }