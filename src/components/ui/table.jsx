/**
 * THE FORTRESS - PRIMITIVE: Table.jsx
 * Location: src/components/ui/Table.jsx
 * Logic: Hardened operational ledger data grid layout engine built on native HTML table sub-elements.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Overflow-auto on the wrapper to keep wide mainnet data on-screen.
 * - MAINNET IDENTITY: Deep-space backgrounds with technical CVT-blue hover states.
 * - CVT NATIVE: Tabular-nums and font-mono for perfect financial alignment.
 */

import * as React from "react"
import { cn } from "../../lib/utils"

const Table = React.forwardRef(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-auto no-scrollbar rounded-xl border border-white/5 bg-[#0a0a0f]/50 backdrop-blur-md">
    <table
      ref={ref}
      className={cn("w-full caption-bottom text-[13px]", className)}
      {...props} 
    />
  </div>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("[&_tr]:border-b [&_tr]:border-white/10 bg-white/[0.02]", className)} {...props} />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props} 
  />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("border-t border-white/10 bg-white/[0.02] font-bold text-slate-200 [&>tr]:last:border-b-0", className)}
    {...props} 
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "border-b border-white/5 transition-colors hover:bg-blue-600/5 data-[state=selected]:bg-blue-600/10",
      className
    )}
    {...props} 
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "h-12 px-4 text-left align-middle font-black uppercase tracking-widest text-[10px] text-slate-500 [&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props} 
  />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "p-4 align-middle font-medium text-slate-300 tabular-nums font-mono [&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props} 
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-[11px] font-bold uppercase tracking-tight text-slate-600", className)}
    {...props} 
  />
))
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}