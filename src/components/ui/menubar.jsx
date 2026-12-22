/**
 * THE FORTRESS - PRIMITIVE: Menubar.jsx
 * Location: src/components/ui/Menubar.jsx
 * Logic: Hardened multi-layer application command menu bar built over Radix foundations.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Added max-w and viewport-aware containment for mobile safety.
 * - MAINNET IDENTITY: Deep-space backgrounds with blue-glow active states.
 * - CVT NATIVE: Technical font scaling for high-precision command navigation.
 */

"use client"

import * as React from "react"
import * as MenubarPrimitive from "@radix-ui/react-menubar"
import { Check, ChevronRight, Circle } from "lucide-react"
import { cn } from "../../lib/utils"

function MenubarMenu({ ...props }) {
  return <MenubarPrimitive.Menu {...props} />;
}

function MenubarGroup({ ...props }) {
  return <MenubarPrimitive.Group {...props} />;
}

function MenubarPortal({ ...props }) {
  return <MenubarPrimitive.Portal {...props} />;
}

function MenubarRadioGroup({ ...props }) {
  return <MenubarPrimitive.RadioGroup {...props} />;
}

function MenubarSub({ ...props }) {
  return <MenubarPrimitive.Sub data-slot="menubar-sub" {...props} />;
}

const Menubar = React.forwardRef(({ className, ...props }, ref) => (
  <MenubarPrimitive.Root
    ref={ref}
    className={cn(
      "flex h-11 items-center space-x-1 rounded-xl border border-white/10 bg-[#0a0a0f]/80 backdrop-blur-xl p-1 shadow-2xl overflow-x-auto no-scrollbar",
      className
    )}
    {...props}
  />
))
Menubar.displayName = "Menubar"

const MenubarTrigger = React.forwardRef(({ className, ...props }, ref) => (
  <MenubarPrimitive.Trigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-lg px-3 py-1.5 text-[11px] font-black uppercase tracking-widest outline-none transition-all focus:bg-blue-600/20 focus:text-blue-400 data-[state=open]:bg-blue-600/10 data-[state=open]:text-blue-400 text-slate-400 hover:text-slate-200",
      className
    )}
    {...props}
  />
))
MenubarTrigger.displayName = "MenubarTrigger"

const MenubarSubTrigger = React.forwardRef(({ className, inset, children, ...props }, ref) => (
  <MenubarPrimitive.SubTrigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-md px-3 py-2 text-[11px] font-bold uppercase tracking-tight outline-none focus:bg-blue-600/20 focus:text-blue-400 data-[state=open]:bg-blue-600/10 data-[state=open]:text-blue-400",
      inset && "pl-9",
      className
    )}
    {...props}
  >
    {children}
    <ChevronRight className="ml-auto h-4 w-4 opacity-50" />
  </MenubarPrimitive.SubTrigger>
))
MenubarSubTrigger.displayName = "MenubarSubTrigger"

const MenubarSubContent = React.forwardRef(({ className, ...props }, ref) => (
  <MenubarPrimitive.SubContent
    ref={ref}
    className={cn(
      "z-50 min-w-[10rem] max-w-[280px] overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0f]/95 backdrop-blur-2xl p-1 text-slate-200 shadow-2xl animate-in fade-in-0 zoom-in-95",
      className
    )}
    {...props}
  />
))
MenubarSubContent.displayName = "MenubarSubContent"

const MenubarContent = React.forwardRef((
  { className, align = "start", alignOffset = -4, sideOffset = 8, ...props },
  ref
) => (
  <MenubarPrimitive.Portal>
    <MenubarPrimitive.Content
      ref={ref}
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-[12rem] max-w-[95vw] overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0f]/95 backdrop-blur-2xl p-1 text-slate-200 shadow-2xl animate-in fade-in-0 zoom-in-95",
        className
      )}
      {...props}
    />
  </MenubarPrimitive.Portal>
))
MenubarContent.displayName = "MenubarContent"

const MenubarItem = React.forwardRef(({ className, inset, ...props }, ref) => (
  <MenubarPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-md px-3 py-2 text-[11px] font-bold uppercase tracking-tight outline-none transition-colors focus:bg-blue-600/20 focus:text-blue-400 data-[disabled]:pointer-events-none data-[disabled]:opacity-30 truncate",
      inset && "pl-9",
      className
    )}
    {...props}
  />
))
MenubarItem.displayName = "MenubarItem"

const MenubarCheckboxItem = React.forwardRef(({ className, children, checked, ...props }, ref) => (
  <MenubarPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-md py-2 pl-9 pr-3 text-[11px] font-bold uppercase tracking-tight outline-none transition-colors focus:bg-blue-600/20 focus:text-blue-400 data-[disabled]:pointer-events-none data-[disabled]:opacity-30",
      className
    )}
    checked={checked}
    {...props}
  >
    <span className="absolute left-3 flex h-3.5 w-3.5 items-center justify-center">
      <MenubarPrimitive.ItemIndicator>
        <Check className="h-4 w-4 text-blue-500 stroke-[3]" />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.CheckboxItem>
))
MenubarCheckboxItem.displayName = "MenubarCheckboxItem"

const MenubarRadioItem = React.forwardRef(({ className, children, ...props }, ref) => (
  <MenubarPrimitive.RadioItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-md py-2 pl-9 pr-3 text-[11px] font-bold uppercase tracking-tight outline-none transition-colors focus:bg-blue-600/20 focus:text-blue-400 data-[disabled]:pointer-events-none data-[disabled]:opacity-30",
      className
    )}
    {...props}
  >
    <span className="absolute left-3 flex h-3.5 w-3.5 items-center justify-center">
      <MenubarPrimitive.ItemIndicator>
        <Circle className="h-2 w-2 fill-blue-500 text-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.RadioItem>
))
MenubarRadioItem.displayName = "MenubarRadioItem"

const MenubarLabel = React.forwardRef(({ className, inset, ...props }, ref) => (
  <MenubarPrimitive.Label
    ref={ref}
    className={cn(
      "px-3 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-500",
      inset && "pl-9",
      className
    )}
    {...props}
  />
))
MenubarLabel.displayName = "MenubarLabel"

const MenubarSeparator = React.forwardRef(({ className, ...props }, ref) => (
  <MenubarPrimitive.Separator
    ref={ref}
    className={cn("-mx-1 my-1 h-px bg-white/5", className)}
    {...props}
  />
))
MenubarSeparator.displayName = "MenubarSeparator"

const MenubarShortcut = ({ className, ...props }) => {
  return (
    <span
      className={cn(
        "ml-auto text-[9px] font-black uppercase tracking-widest text-slate-600 bg-white/5 px-1.5 py-0.5 rounded border border-white/5", 
        className
      )}
      {...props}
    />
  )
}
MenubarShortcut.displayName = "MenubarShortcut"

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
}