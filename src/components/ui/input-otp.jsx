/**
 * THE FORTRESS - PRIMITIVE: InputOTP.jsx
 * Location: src/components/ui/InputOTP.jsx
 * Logic: Hardened security token input terminal wrapper built over input-otp context modules.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - SCREEN RETENTION: Centered flex-wrap container to prevent side-bleed on small screens.
 * - MAINNET IDENTITY: High-contrast borders and CVT-blue active indicators.
 * - SECURITY UX: Hardened caret animation and slot visibility for 2FA/Signing.
 */

"use client"

import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"
import { Minus } from "lucide-react"
import { cn } from "../../lib/utils"

const InputOTP = React.forwardRef(({ className, containerClassName, ...props }, ref) => (
  <OTPInput
    ref={ref}
    containerClassName={cn(
      "flex items-center gap-2 has-[:disabled]:opacity-50 justify-center", 
      containerClassName
    )}
    className={cn("disabled:cursor-not-allowed", className)}
    {...props}
  />
))
InputOTP.displayName = "InputOTP"

const InputOTPGroup = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center gap-1", className)} {...props} />
))
InputOTPGroup.displayName = "InputOTPGroup"

const InputOTPSlot = React.forwardRef(({ index, className, ...props }, ref) => {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext.slots[index]

  return (
    <div
      ref={ref}
      className={cn(
        "relative flex h-12 w-10 items-center justify-center border-2 border-white/10 bg-[#0a0a0f] text-sm font-black transition-all rounded-lg",
        isActive && "z-10 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]",
        className
      )}
      {...props}
    >
      <span className="text-slate-200">{char}</span>
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-5 w-0.5 animate-caret-blink bg-blue-400 duration-1000" />
        </div>
      )}
    </div>
  )
})
InputOTPSlot.displayName = "InputOTPSlot"

const InputOTPSeparator = React.forwardRef(({ ...props }, ref) => (
  <div ref={ref} role="separator" className="text-slate-700" {...props}>
    <Minus className="w-4 h-4" />
  </div>
))
InputOTPSeparator.displayName = "InputOTPSeparator"

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }