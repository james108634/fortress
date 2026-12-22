/**
 * THE FORTRESS - PRIMITIVE: Textarea.jsx
 * Location: src/components/ui/Textarea.jsx
 * Logic: Hardened multi-line input text component layer with custom browser zoom-override safeguards.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Forced 16px mobile font to prevent iOS zoom-bleed.
 * - MAINNET IDENTITY: Deep-space background with technical blue focus rings.
 * - CVT NATIVE: Monospaced font-ready for XDR strings and technical memos.
 */

import * as React from "react"
import { cn } from "../../lib/utils"

const Textarea = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-xl border-2 border-white/10 bg-[#0a0a0f] px-4 py-3 text-[16px] md:text-[13px] font-medium text-slate-200 shadow-inner transition-all",
        "placeholder:text-slate-600 placeholder:font-medium",
        "focus-visible:outline-none focus-visible:border-blue-500/50 focus-visible:ring-4 focus-visible:ring-blue-500/10",
        "disabled:cursor-not-allowed disabled:opacity-30",
        "font-mono selection:bg-blue-500/30", // Essential for technical data selection
        className
      )}
      ref={ref}
      {...props} 
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }