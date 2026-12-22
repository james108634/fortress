/**
 * THE FORTRESS - PRIMITIVE: Toaster.jsx
 * Location: src/components/ui/Toaster.jsx
 * Logic: Hardened multi-state application toast broadcast module over Sonner contexts.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Optimized toast positioning for mobile viewport safety.
 * - MAINNET IDENTITY: Deep-space backgrounds with technical CVT-blue action buttons.
 * - CVT NATIVE: Technical font weights for unavailable valuation alerts and status updates.
 */

"use client";

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"
import { cn } from "../../lib/utils"

const Toaster = ({
  ...props
}) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: cn(
            "group toast group-[.toaster]:bg-[#0a0a0f] group-[.toaster]:text-slate-200",
            "group-[.toaster]:border-white/10 group-[.toaster]:shadow-2xl group-[.toaster]:rounded-xl",
            "font-bold uppercase tracking-tight text-[12px]"
          ),
          description: "group-[.toast]:text-slate-500 font-medium tracking-normal lowercase first-letter:uppercase",
          actionButton: cn(
            "group-[.toast]:bg-blue-600 group-[.toast]:text-white font-black uppercase tracking-widest text-[10px]",
            "hover:bg-blue-500 transition-colors"
          ),
          cancelButton:
            "group-[.toast]:bg-white/5 group-[.toast]:text-slate-400 font-black uppercase tracking-widest text-[10px]",
          closeButton: "group-[.toast]:bg-[#0a0a0f] group-[.toast]:border-white/10",
        },
      }}
      {...props} 
    />
  )
}

export { Toaster }