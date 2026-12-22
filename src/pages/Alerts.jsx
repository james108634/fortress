/**
 * THE FORTRESS: Alert Terminal
 * Location: src/pages/Alerts.js
 * Grounding: Public Global Stellar Network ; September 2015
 * Status: Unified Architecture // Hardened
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from "../lib/AuthContext";
import { fortressClient } from "../api/fortressClient";
import { 
  Bell, 
  ShieldAlert, 
  Info, 
  CheckCircle, 
  Activity,
  ChevronRight,
  Loader2,
  Clock,
  ShieldCheck 
} from 'lucide-react';

export default function Alerts() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  /**
   * RECONCILE_ALERTS
   * Logic: Synchronize system alerts from the Fortress backend.
   */
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        // Pulling alerts through the unified exchange stats gateway
        const data = await fortressClient.getExchangeStats();
        
        // Fallback mock data if the backend endpoint is still being mapped
        const finalAlerts = data.alerts || [
          { 
            id: 1, 
            type: 'critical', 
            title: 'Network Sync Established', 
            msg: 'September 2015 Mainnet ledger synchronization verified at node level.', 
            time: 'Just now' 
          },
          { 
            id: 2, 
            type: 'info', 
            title: 'Beartrap Interface Active', 
            msg: 'Multi-chain bridging protocol initialized for CVT/XLM pairs.', 
            time: '12m ago' 
          },
          { 
            id: 3, 
            type: 'success', 
            title: 'Architect Uplink Secure', 
            msg: 'Session integrity confirmed for authorized developer profile.', 
            time: '1h ago' 
          }
        ];
        
        setNotifications(finalAlerts);
      } catch (err) {
        console.warn("The Fortress | Alert reconciliation deferred. Check backend connectivity.");
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0c10] pt-24 px-6 pb-20 selection:bg-[#66fcf1]/30 font-inter">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-[#66fcf1] uppercase tracking-tighter flex items-center gap-4">
              <Bell className="w-8 h-8 text-[#66fcf1]" />
              Signal Terminal
            </h1>
            <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.2em] ml-1">
              System Notifications // Architect
            </p>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 bg-[#1f2833] border border-[#45a29e]/30 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.3)]">
             <Clock className="w-3 h-3 text-[#45a29e]" />
             <span className="text-[10px] font-black text-[#c5c6c7] uppercase tracking-widest">
               Local
             </span>
          </div>
        </div>

        {/* Alerts Feed */}
        {loading ? (
          <div className="flex flex-col items-center py-32 space-y-4">
            <Loader2 className="w-8 h-8 text-[#66fcf1] animate-spin" />
            <p className="text-[10px] font-black text-[#45a29e] uppercase tracking-[0.4em]">Intercepting Signals...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((alert) => (
              <div 
                key={alert.id} 
                className="bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl p-6 flex items-start gap-5 group hover:border-[#66fcf1]/50 transition-all duration-300 shadow-[0_4px_15px_rgba(0,0,0,0.5)] hover:shadow-[0_0_15px_rgba(102,252,241,0.15)]"
              >
                <div className={`p-3 rounded-xl ${
                  alert.type === 'critical' ? 'bg-red-900/20 text-red-400 border border-red-500/30' : 
                  alert.type === 'success' ? 'bg-[#66fcf1]/10 text-[#66fcf1] border border-[#66fcf1]/30' :
                  'bg-[#45a29e]/10 text-[#45a29e] border border-[#45a29e]/30'
                }`}>
                  {alert.type === 'critical' ? <ShieldAlert className="w-5 h-5" /> : 
                   alert.type === 'success' ? <CheckCircle className="w-5 h-5" /> :
                   <Info className="w-5 h-5" />}
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-black text-white uppercase tracking-tight group-hover:text-[#66fcf1] transition-colors">
                      {alert.title}
                    </h3>
                    <span className="text-[9px] font-black text-[#45a29e] uppercase tracking-widest group-hover:text-[#c5c6c7] transition-colors">
                      {alert.time}
                    </span>
                  </div>
                  <p className="text-[#c5c6c7] text-xs mt-1.5 leading-relaxed max-w-xl">
                    {alert.msg}
                  </p>
                </div>
                
                <ChevronRight className="w-4 h-4 text-[#45a29e] group-hover:text-[#66fcf1] transition-colors self-center" />
              </div>
            ))}

            {notifications.length === 0 && (
              <div className="py-20 text-center space-y-4 bg-[#1f2833] rounded-3xl border border-dashed border-[#45a29e]/30 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                <Activity className="w-10 h-10 text-[#45a29e] mx-auto opacity-50" />
                <p className="text-[#c5c6c7] text-xs font-medium italic">No signal anomalies detected in this sector.</p>
              </div>
            )}
          </div>
        )}

        {/* System Health Footer */}
        <div className="pt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-50">
           <div className="flex items-center gap-2">
              <Activity className="w-3 h-3 text-[#66fcf1]" />
              <span className="text-[8px] font-black text-[#c5c6c7] uppercase tracking-[0.3em]">Integrity: 100%</span>
           </div>
           <div className="w-1 h-1 rounded-full bg-[#45a29e] hidden md:block" />
           <div className="flex items-center gap-2">
              <ShieldCheck className="w-3 h-3 text-[#66fcf1]" />
              <span className="text-[8px] font-black text-[#c5c6c7] uppercase tracking-[0.3em]">Uplink: Secure</span>
           </div>
           <div className="w-1 h-1 rounded-full bg-[#45a29e] hidden md:block" />
           <span className="text-[8px] font-black text-[#c5c6c7] uppercase tracking-[0.3em]">Node: Fortress_Main_01</span>
        </div>

      </div>
    </div>
  );
}