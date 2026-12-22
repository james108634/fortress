/**
 * THE FORTRESS - PRIMITIVE: Avatar.jsx
 * Location: src/components/ui/Avatar.jsx
 * Logic: Hardened layout avatar primitive built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - VISUAL CONTAINMENT: Added a subtle border and shadow to prevent background bleed.
 * - LAYOUT STABILITY: Forced shrink-0 and aspect-square to lock dimensions on mobile.
 * - FALLBACK ESTHETIC: Adjusted fallback colors to match the deep-space Mainnet theme.
 */

"use client"

import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"
import { cn } from "../../lib/utils"

const Avatar = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/10 bg-[#0a0a0f] shadow-inner",
      className
    )}
    {...props}
  />
))
Avatar.displayName = "Avatar"

const AvatarImage = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn("aspect-square h-full w-full object-cover", className)}
    {...props}
  />
))
AvatarImage.displayName = "AvatarImage"

const AvatarFallback = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      "flex h-full w-full items-center justify-center rounded-full bg-slate-900 text-[10px] font-black uppercase tracking-tighter text-slate-400",
      className
    )}
    {...props}
  />
))
AvatarFallback.displayName = "AvatarFallback"

export { Avatar, AvatarImage, AvatarFallback }