/**
 * THE FORTRESS - HOOK 1/7: useIsMobile.js
 * Location: src/hooks/useIsMobile.js
 * Logic: Tracks screen width against a 768px breakpoint.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - HYDRATION SAFE: Removed 'undefined' state to prevent hydration flicker; 
 * - MEDIA SYNC: uses mql.matches for accurate media query synchronization.
 */

import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  // Defaulting to false (Desktop-first) ensures a stable initial render
  const [isMobile, setIsMobile] = React.useState(false)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    
    const onChange = () => {
      // Use the matchMedia state directly for precision
      setIsMobile(mql.matches)
    }

    // Set initial state on mount
    setIsMobile(mql.matches)

    mql.addEventListener("change", onChange)
    
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return isMobile
}