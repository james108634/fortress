/**
 * THE FORTRESS - PAGE 3: Alfred
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/Alfred.js
 * Logic: Entry point for the A.L.F.R.E.D. AI Concierge module.
 * Hardening: 
 * - Integrated Fortress design language (#0b0c10 background, cyan/teal accents).
 * - Full-height layout optimization for long-form AI interactions.
 * - Added mission-critical acronym branding: Logic, Facilitation, Execution.
 */

// --- src/components/alfred/Alfred.js ---

import React from "react";
// Go up two levels to find home/Navbar
import Navbar from "../../components/home/Navbar"; 
// Use ./ because AlfredChat is in the same folder
import AlfredChat from "./AlfredChat"; 
import { Bot, Shield } from "lucide-react";

export default function Alfred({ user, userLayer }) {
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 overflow-hidden flex flex-col font-inter">
      <Navbar />
      
      {/* The content area is set to h-screen with padding to account for the fixed Navbar,
          ensuring AlfredChat can handle its own internal scrolling for long conversations.
      */}
      <div className="flex-1 pt-24 pb-10 px-6 flex flex-col">
        <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
          
          {/* Hardened Concierge Header */}
          <div className="flex items-end justify-between mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-[#45a29e]/10 border border-[#45a29e]/30 rounded-lg">
                  <Bot className="w-4 h-4 text-[#66fcf1]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#66fcf1]">
                  Active Intelligence
                </span>
              </div>
              
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-3">
                A.L.F.R.E.D. 
                <span className="text-[#45a29e] not-italic text-2xl font-light">/</span>
                <span className="text-[#66fcf1]">Concierge</span>
              </h1>
              
              <p className="text-[#45a29e] text-[10px] font-bold uppercase tracking-widest max-w-2xl">
                Assistant for <span className="text-[#c5c6c7]">Logic</span>, 
                <span className="text-[#c5c6c7]"> Facilitation</span>, 
                <span className="text-[#c5c6c7]"> Response</span>, 
                <span className="text-[#c5c6c7]"> Execution</span> & 
                <span className="text-[#c5c6c7]"> Direction</span>
              </p>
            </div>

            {/* Tier and identity policy */}
            <div className="hidden md:flex items-center gap-4 px-4 py-2 bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.3)]">
                <div className="text-right">
                    <p className="text-[9px] font-black text-[#c5c6c7] uppercase tracking-widest">Concierge Policy</p>
                    <p className="text-[10px] font-bold text-[#66fcf1] uppercase">Identity Locked</p>
                </div>
                <Shield className="w-4 h-4 text-[#66fcf1]" />
            </div>
          </div>

          {/* Main Chat Interface */}
          <div className="flex-1 bg-[#1f2833] border border-[#45a29e]/30 rounded-3xl overflow-hidden relative shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
            {/* Background Accent Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-[#66fcf1]/50 to-transparent" />
            
            <AlfredChat user={user} userLayer={userLayer} />
          </div>
          
        </div>
      </div>
    </div>
  );
}
