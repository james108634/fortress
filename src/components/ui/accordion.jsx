/**
 * THE FORTRESS - PRIMITIVE: Accordion.jsx
 * Location: src/components/ui/Accordion.jsx
 * Logic: Hardened layout accordion primitive built atop Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - UI Authority: Removed 'hover:underline' for a cleaner, professional fintech look.
 * - Branding: Integrated Amber-500 transitions and high-density typography.
 * - Identity: Added subtle network context clues for dashboard consistency.
 */

import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { cn } from "../../lib/utils";

const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn(
      "border-b border-white/5 bg-white/[0.01] transition-colors data-[state=open]:bg-white/[0.03]",
      className
    )}
    {...props}
  />
));
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "flex flex-1 items-center justify-between py-5 px-4 text-xs font-black uppercase tracking-widest transition-all text-left text-slate-400 hover:text-white [&[data-state=open]>svg]:rotate-180 [&[data-state=open]]:text-amber-500",
        className
      )}
      {...props}
    >
      {children}
      <ChevronDown
        className="h-3.5 w-3.5 shrink-0 text-slate-600 transition-transform duration-300"
      />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = "AccordionTrigger";

const AccordionContent = React.forwardRef(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className="overflow-hidden text-[11px] leading-relaxed text-slate-500 data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    {...props}
  >
    <div className={cn("pb-6 pt-0 px-4 font-medium", className)}>
      {children}
      {/* Production Verification - Localized to content */}
      <div className="mt-4 flex items-center gap-1.5 opacity-20 select-none pointer-events-none">
         <ShieldCheck className="w-3 h-3" />
         <span className="text-[8px] font-black uppercase tracking-[0.2em]">Verified Documentation</span>
      </div>
    </div>
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = "AccordionContent";

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };