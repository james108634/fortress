/**
 * THE FORTRESS - PRIMITIVE: Resizable.jsx
 * Location: src/components/ui/Resizable.jsx
 * Logic: Hardened split-view workspace structural layout engine over react-resizable-panels.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Forced overflow-hidden on groups to prevent layout shifting.
 * - MAINNET IDENTITY: High-contrast handles with CVT-blue focus states.
 * - UX PRECISION: Adjusted handle hit-zones for better accuracy on touch and desktop.
 */

"use client"

import * as React from "react"
import { GripVertical } from "lucide-react"
import * as ResizablePrimitive from "react-resizable-panels"
import { cn } from "../../lib/utils"

const ResizablePanelGroup = ({
  className,
  ...props
}) => (
  <ResizablePrimitive.PanelGroup
    className={cn(
      "flex h-full w-full data-[panel-group-direction=vertical]:flex-col overflow-hidden",
      className
    )}
    {...props}
  />
)
ResizablePanelGroup.displayName = "ResizablePanelGroup"

const ResizablePanel = ResizablePrimitive.Panel

const ResizableHandle = ({
  withHandle,
  className,
  ...props
}) => (
  <ResizablePrimitive.PanelResizeHandle
    className={cn(
      "relative flex w-1 items-center justify-center bg-white/5 transition-colors",
      "hover:bg-blue-500/30 data-[state=drag]:bg-blue-500/50",
      "after:absolute after:inset-y-0 after:left-1/2 after:w-2 after:-translate-x-1/2",
      "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500",
      "data-[panel-group-direction=vertical]:h-1 data-[panel-group-direction=vertical]:w-full",
      "data-[panel-group-direction=vertical]:after:left-0 data-[panel-group-direction=vertical]:after:h-2 data-[panel-group-direction=vertical]:after:w-full data-[panel-group-direction=vertical]:after:-translate-y-1/2 data-[panel-group-direction=vertical]:after:translate-x-0",
      "[&[data-panel-group-direction=vertical]>div]:rotate-90",
      className
    )}
    {...props}
  >
    {withHandle && (
      <div
        className="z-50 flex h-6 w-4 items-center justify-center rounded-md border border-white/10 bg-[#0a0a0f] shadow-2xl group"
      >
        <GripVertical className="h-3 w-3 text-slate-500 group-hover:text-blue-400 transition-colors" />
      </div>
    )}
  </ResizablePrimitive.PanelResizeHandle>
)
ResizableHandle.displayName = "ResizableHandle"

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }