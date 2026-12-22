/**
 * THE FORTRESS - PRIMITIVE: Alert.jsx
 * Location: src/components/ui/Alert.jsx
 * Logic: Hardened informational banner primitives with structural variants.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: Purged all explicit TypeScript boundaries for clean server interpretation.
 */

import * as React from "react";
import { cva } from "class-variance-authority";
import { ShieldCheck } from "lucide-react";
import { cn } from "../../lib/utils";

const alertVariants = cva(
  "relative w-full rounded-2xl border px-5 py-4 text-sm [&>svg+div]:translate-y-[-1px] [&>svg]:absolute [&>svg]:left-5 [&>svg]:top-5 [&>svg]:text-foreground [&>svg~*]:pl-8 shadow-xl overflow-hidden",
  {
    variants: {
      variant: {
        default: "bg-[#0e0e16]/80 backdrop-blur-xl border-white/10 text-slate-300 [&>svg]:text-slate-400",
        destructive:
          "bg-red-500/5 border-red-500/20 text-red-400 [&>svg]:text-red-500 shadow-red-500/5",
        success:
          "bg-emerald-500/5 border-emerald-500/20 text-emerald-400 [&>svg]:text-emerald-500 shadow-emerald-500/5",
        warning:
          "bg-amber-500/5 border-amber-500/20 text-amber-400 [&>svg]:text-amber-500 shadow-amber-500/5",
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
    {/* Background Branding Overlay */}
    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
       <ShieldCheck className="w-12 h-12 text-white" />
    </div>
  </div>
));
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1.5 font-black uppercase tracking-widest text-[10px] leading-none", className)}
    {...props}
  />
));
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-[11px] font-bold leading-relaxed text-current/70 uppercase tracking-tight", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };