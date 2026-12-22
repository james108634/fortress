/**
 * THE FORTRESS - PRODUCTION QUERY ENGINE
 * Location: src/lib/queryClient.js
 * Logic: Centralized state management and cache coordinator for multi-chain asynchronous data fetching.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: 
 * - Standardized staleTime to 30s to balance data freshness and RPC load.
 * - Global error interceptor to trigger "The Fortress" toast notifications.
 * - Disabled refetchOnWindowFocus to prevent redundant Mainnet network calls.
 */

import { QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export const queryClientInstance = new QueryClient({
    defaultOptions: {
        queries: {
            // Data is considered fresh for 30 seconds
            staleTime: 30 * 1000, 
            
            // Keeps unused data in memory for 5 minutes
            gcTime: 5 * 60 * 1000, 

            // Only retry once to avoid excessive network traffic on failure
            retry: 1,

            // Disable refetching when switching browser tabs (prevents RPC spam)
            refetchOnWindowFocus: false,

            // Handle global errors for all queries
            throwOnError: false,
        },
        mutations: {
            // Global error feedback for failed transactions/actions
            onError: (error) => {
                console.error("The Fortress | Query Engine Error:", error);
                toast.error("Protocol Error", {
                    description: error.message || "An unexpected error occurred in the data layer.",
                });
            }
        }
    },
});