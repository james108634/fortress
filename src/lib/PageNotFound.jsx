import React from 'react';
import { useNavigate } from 'react-router-dom';

const PageNotFound = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#0b0c10] flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-6xl font-black text-white mb-4 italic">404</h1>
      <p className="text-[#45a29e] font-mono text-sm uppercase tracking-widest mb-8">
        Access Denied: Path not recognized by The Fortress.
      </p>
      <button 
        onClick={() => navigate('/dashboard')}
        className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest rounded-xl transition-all"
      >
        Return to Dashboard
      </button>
    </div>
  );
};
export default PageNotFound;
