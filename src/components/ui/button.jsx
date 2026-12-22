/**
 * THE FORTRESS - PRIMITIVE: Button.jsx
 * Location: src/components/ui/Button.jsx
 * Logic: Hardened interactive action terminal primitive utilizing class-variance-authority structures.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Added overflow-hidden and truncate to prevent text bleed on mobile.
 * - CVT NATIVE: Added 'fortress' variant for high-value CVT actions (unavailable focus).
 * - MAINNET SECURITY: Shifted to high-contrast borders and deep-space backgrounds.
 */

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[11px] font-black uppercase tracking-widest transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 overflow-hidden",
  {
    variants: {
      variant: {
        // Mainnet Standard
        default:
          "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.2)] hover:bg-blue-500 border border-blue-400/20",
        // CVT/unavailable Specific - Glowing interactive state
        fortress:
          "bg-[#0a0a0f] text-blue-400 border border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)] hover:bg-blue-500/10 hover:border-blue-400 hover:shadow-[0_0_25px_rgba(59,130,246,0.2)]",
        destructive:
          "bg-red-950/20 text-red-500 border border-red-500/50 shadow-sm hover:bg-red-500/20",
        outline:
          "border border-white/10 bg-transparent shadow-sm hover:bg-white/5 hover:text-white",
        secondary:
          "bg-slate-900 text-slate-300 border border-white/5 shadow-sm hover:bg-slate-800",
        ghost: "hover:bg-white/5 hover:text-white text-slate-400",
        link: "text-blue-400 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-md px-3 text-[10px]",
        lg: "h-12 rounded-xl px-10 text-[12px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    >
      <span className="truncate">{props.children}</span>
    </Comp>
  )
})
Button.displayName = "Button"

export { Button, buttonVariants }