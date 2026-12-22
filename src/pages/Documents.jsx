/**
 * THE FORTRESS: Documents & Verification
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/Documents.js
 * Grounding: Public Global Stellar Network ; September 2015
 * Status: Unified Architecture // Hardened
 */

import React, { useState, useEffect } from 'react';
import { fortressClient } from "../api/fortressClient"; 
import { useAuth } from "../lib/AuthContext";
import { 
  FileText, 
  ShieldCheck, 
  UploadCloud, 
  AlertCircle, 
  Loader2 
} from 'lucide-react';

export default function Documents() {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  /**
   * RECONCILE_VAULT_METADATA
   * Logic: Synchronize document status and compliance flags via unified gateway.
   */
  useEffect(() => {
    const fetchDocs = async () => {
      try {
        setLoading(true);
        // Using the unified client to fetch document metadata
        const response = await fortressClient.getExchangeStats();
        setDocs(response.documents || []);
      } catch (err) {
        console.error("The Fortress | Document retrieval deferred.");
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0c10] pt-24 px-6 selection:bg-[#66fcf1]/30 font-inter">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Hardened Header */}
        <div className="flex items-center justify-between border-b border-[#45a29e]/30 pb-8">
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
              Secure Repository
            </h1>
            <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.2em] mt-2">
              Verification & Compliance // Sept 2015 Mainnet
            </p>
          </div>
          <div className="p-3 bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl shadow-[0_4px_10px_rgba(0,0,0,0.3)]">
            <ShieldCheck className="w-6 h-6 text-[#66fcf1]" />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center py-20 space-y-4">
            <Loader2 className="w-8 h-8 text-[#66fcf1] animate-spin" />
            <p className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest">Synchronizing Vault...</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {docs.length === 0 ? (
              <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-3xl p-12 text-center space-y-4 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                <div className="flex justify-center">
                   <FileText className="w-12 h-12 text-[#45a29e] opacity-30" />
                </div>
                <p className="text-[#c5c6c7] text-sm font-medium">No encrypted documents found in this sector.</p>
                <button className="inline-flex items-center gap-2 px-6 py-3 bg-[#0b0c10] border border-[#45a29e]/50 rounded-xl text-[10px] font-black text-[#66fcf1] uppercase tracking-widest hover:border-[#66fcf1] transition-all shadow-md">
                  <UploadCloud className="w-4 h-4" />
                  Initiate Upload
                </button>
              </div>
            ) : (
              docs.map((doc) => (
                <div key={doc.id} className="bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl p-6 flex items-center justify-between group hover:border-[#66fcf1]/50 transition-all duration-300 shadow-[0_4px_10px_rgba(0,0,0,0.3)]">
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-[#0b0c10] rounded-xl border border-[#45a29e]/20 group-hover:border-[#66fcf1]/30 transition-colors">
                        <FileText className="w-5 h-5 text-[#45a29e] group-hover:text-[#66fcf1] transition-colors" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white uppercase tracking-tight">{doc.name}</p>
                        <p className="text-[10px] text-[#45a29e] font-black uppercase tracking-widest">{doc.status}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-2 px-3 py-1 bg-[#0b0c10]/50 rounded-full border border-[#45a29e]/10">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#66fcf1] animate-pulse" />
                      <span className="text-[8px] font-black text-[#c5c6c7] uppercase tracking-tighter">SECURE_LINK</span>
                   </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Security Footer */}
        <div className="pt-10 text-center opacity-30">
          <p className="text-[#45a29e] text-[8px] font-black uppercase tracking-[0.4em]">
            AES-256 Storage · Public Global Stellar Network · Architected by James Lambert
          </p>
        </div>
      </div>
    </div>
  );
}