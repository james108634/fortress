/**
 * THE FORTRESS - PRIMITIVE: Calendar.jsx
 * Location: src/components/ui/Calendar.jsx
 * Logic: Hardened timeline interface wrapper utilizing react-day-picker properties.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Added w-fit and max-w-full to prevent horizontal overflow on mobile.
 * - MAINNET THEME: Integrated CVT-blue accents for active selections and today's date.
 * - UI LOCK: Forced rigid cell sizing to ensure the grid never shifts or collapses.
 */

"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"
import { cn } from "../../lib/utils"
import { buttonVariants } from "../components/ui/button"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3 bg-[#0a0a0f] border border-white/10 rounded-xl shadow-2xl w-fit max-w-full", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center mb-2",
        caption_label: "text-[11px] font-black uppercase tracking-[0.2em] text-slate-200",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "fortress" }),
          "h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 border-none shadow-none"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse",
        head_row: "flex w-full justify-between mb-2",
        head_cell:
          "text-slate-500 rounded-md w-9 font-black text-[9px] uppercase tracking-tighter",
        row: "flex w-full mt-1 justify-between",
        cell: cn(
          "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-blue-500/10",
          props.mode === "range"
            ? "[&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
            : "[&:has([aria-selected])]:rounded-md"
        ),
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-bold text-[11px] aria-selected:opacity-100 hover:bg-blue-500/20 hover:text-blue-400 transition-all"
        ),
        day_range_start: "day-range-start",
        day_range_end: "day-range-end",
        // CVT / unavailable Branding for Selected Dates
        day_selected:
          "bg-blue-600 text-white hover:bg-blue-500 hover:text-white focus:bg-blue-600 focus:text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]",
        day_today: "bg-slate-800 text-blue-400 border border-blue-500/30",
        day_outside:
          "day-outside text-slate-700 opacity-50 aria-selected:bg-blue-500/5 aria-selected:text-slate-500",
        day_disabled: "text-slate-800 opacity-20",
        day_range_middle:
          "aria-selected:bg-blue-500/10 aria-selected:text-blue-200",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ className, ...iconProps }) => (
          <ChevronLeft className={cn("h-4 w-4 text-blue-400", className)} {...iconProps} />
        ),
        IconRight: ({ className, ...iconProps }) => (
          <ChevronRight className={cn("h-4 w-4 text-blue-400", className)} {...iconProps} />
        ),
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar"

export { Calendar }