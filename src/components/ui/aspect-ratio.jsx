/**
 * THE FORTRESS - PRIMITIVE: Alert.jsx
 * Location: src/components/ui/Alert.jsx
 * Logic: Hardened informational banner primitives with structural variants and overflow protection.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - RESPONSIVE LOCK: Added break-words and overflow-hidden to prevent screen bleed.
 * - MAINNET IDENTITY: Anchored to the September 2015 production standard.
 * - CVT NATIVE: Added a specific variant for the unavailable CVT valuation display.
 */

import * as React from "react";
import { cva } from "class-variance-authority";
import { ShieldCheck } from "lucide-react";
import { cn } from "../../lib/utils";

const alertVariants = cva(
  "relative w-full rounded-2xl border px-5 py-4 text-sm [&>svg+div]:translate-y-[-1px] [&>svg]:absolute [&>svg]:left-5 [&>svg]:top-5 [&>svg]:text-foreground [&>svg~*]:pl-9 shadow-xl overflow-hidden break-words",
  {
    variants: {
      variant: {
        default: "bg-[#0a0a0f] backdrop-blur-xl border-white/10 text-slate-300 [&>svg]:text-slate-400",
        destructive:
          "bg-red-950/20 border-red-500/40 text-red-400 [&>svg]:text-red-500 shadow-red-900/20",
        success:
          "bg-emerald-950/20 border-emerald-500/40 text-emerald-400 [&>svg]:text-emerald-500 shadow-emerald-900/20",
        warning:
          "bg-amber-950/20 border-amber-500/40 text-amber-400 [&>svg]:text-amber-500 shadow-amber-900/20",
        // NATIVE CVT VARIANT - Hardened for unavailable Valuation Display
        fortress: 
          "bg-blue-950/30 border-blue-400/50 text-blue-100 [&>svg]:text-blue-400 shadow-blue-900/30 border-l-4 border-l-blue-500",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Alert = React.forwardRef(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  >
    {/* Background Branding Overlay - Fixed position to prevent layout shifts */}
    <div className="absolute -top-2 -right-2 p-4 opacity-[0.03] pointer-events-none select-none">
       <ShieldCheck className="w-16 h-16 text-white" />
    </div>
  </div>
));
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn(
      "mb-1.5 font-black uppercase tracking-widest text-[11px] leading-none truncate", 
      className
    )}
    {...props}
  />
));
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-[12px] font-bold leading-relaxed text-current/80 uppercase tracking-tight break-words hyphens-auto", 
      className
    )}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };