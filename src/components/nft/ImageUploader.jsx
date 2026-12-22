/**
 * THE FORTRESS - COMPONENT: ImageUploader.jsx
 * Location: src/components/nft/ImageUploader.jsx
 * Logic: NFT artwork asset ingestion with automatic memory cleanup hooks.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening:
 * - Memory Management: Revoke ObjectURLs to prevent browser memory leaks.
 * - Constraints: Enforce 10MB limit and valid image types for IPFS/Mainnet storage.
 * - Layout: Ensure the preview doesn't push content off-screen on mobile.
 */

import { useRef, useState, useEffect } from "react";
import { Upload, ImageIcon, X, FileWarning } from "lucide-react";

const MAX_FILE_SIZE_MB = 10;

export default function ImageUploader({ image, setImage }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(null);

  // Clean up preview URLs to prevent memory leaks in production
  useEffect(() => {
    return () => {
      if (image?.previewUrl) URL.revokeObjectURL(image.previewUrl);
    };
  }, [image]);

  const handleFile = (file) => {
    setError(null);
    if (!file) return;

    // Validate File Type
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }

    // Validate File Size (Mainnet storage optimization)
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`Image too large. Max size is ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImage({ file, previewUrl });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-amber-400" />
          NFT Artwork
        </h3>
        <span className="text-[9px] text-slate-500 font-mono">STLR-MAINNET</span>
      </div>

      {image ? (
        <div className="relative group overflow-hidden rounded-xl border border-white/10">
          <img
            src={image.previewUrl}
            alt="NFT preview"
            className="w-full aspect-square object-cover bg-black/40"
          />
          
          {/* Production Controls */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3">
             <button
              onClick={() => inputRef.current?.click()}
              className="bg-white text-black text-[10px] font-black px-3 py-2 rounded-lg uppercase tracking-tighter hover:bg-amber-400 transition-colors"
            >
              Replace
            </button>
            <button
              onClick={() => setImage(null)}
              className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 bg-black/60 border-t border-white/5 backdrop-blur-md">
            <p className="text-[10px] text-white font-mono font-bold truncate">
              {image.file.name}
            </p>
            <p className="text-slate-500 text-[9px] uppercase font-black mt-0.5">
              {(image.file.size / 1024).toFixed(1)} KB • Public Network
            </p>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl aspect-square flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
            dragging
              ? "border-amber-500 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.1)]"
              : "border-white/10 hover:border-amber-500/40 hover:bg-white/[0.03]"
          }`}
        >
          <div className="bg-white/5 p-4 rounded-full mb-4">
            <Upload className={`w-8 h-8 transition-colors ${dragging ? "text-amber-400" : "text-slate-600"}`} />
          </div>
          <p className="text-slate-300 text-sm font-black uppercase tracking-tighter text-center px-4">
            {dragging ? "Release to Upload" : "Upload Mainnet Artwork"}
          </p>
          <p className="text-slate-500 text-[10px] mt-2 font-bold uppercase tracking-widest">
            Max {MAX_FILE_SIZE_MB}MB • PNG, JPG, GIF
          </p>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-[11px] font-bold animate-in fade-in slide-in-from-top-1">
          <FileWarning className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
      
      <p className="mt-4 text-[9px] text-slate-600 text-center uppercase tracking-widest font-black italic">
        Stellar Assets | September 2015 Public Ledger
      </p>
    </div>
  );
}