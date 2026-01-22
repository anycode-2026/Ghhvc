
import React from 'react';
import { Facebook, Twitter, Instagram, Send } from 'lucide-react';
import { GlobalSettings } from '../types';

interface FooterProps {
  onOpenNews: () => void;
  settings: GlobalSettings;
}

export const Footer: React.FC<FooterProps> = ({ onOpenNews, settings }) => {
  return (
    <footer className="w-full mt-20 pb-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
          
          {/* Shine Effect */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"></div>

          <div className="text-center md:text-left">
             <h3 className="text-2xl font-black text-white mb-2 tracking-tighter">WEB <span className="text-blue-500">2</span></h3>
             <p className="text-slate-400 text-sm max-w-xs mx-auto md:mx-0">
               {settings.textContent?.footerText || "Next-gen AI dubbing. Breaking barriers with neural voice synthesis."}
             </p>
             <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-4 text-xs font-bold text-slate-500">
                <span onClick={onOpenNews} className="hover:text-blue-400 cursor-pointer transition-colors">NEWS & UPDATES</span>
                <span className="hover:text-blue-400 cursor-pointer transition-colors">PRIVACY POLICY</span>
                <span className="hover:text-blue-400 cursor-pointer transition-colors">TERMS</span>
             </div>
          </div>

          <div className="flex flex-col items-center md:items-end gap-4">
             <div className="flex gap-3">
                <a href={settings.socialLinks?.instagram || '#'} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-black border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500 hover:bg-blue-500/10 transition-all group">
                   <Instagram size={18} className="group-hover:scale-110 transition-transform"/>
                </a>
                 <a href={settings.socialLinks?.facebook || '#'} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-black border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500 hover:bg-blue-500/10 transition-all group">
                   <Facebook size={18} className="group-hover:scale-110 transition-transform"/>
                </a>
                 <a href={settings.socialLinks?.twitter || '#'} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-black border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500 hover:bg-blue-500/10 transition-all group">
                   <Twitter size={18} className="group-hover:scale-110 transition-transform"/>
                </a>
                <a href={settings.socialLinks?.telegram || '#'} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-black border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500 hover:bg-blue-500/10 transition-all group">
                   <Send size={18} className="group-hover:scale-110 transition-transform"/>
                </a>
             </div>
             <p className="text-[10px] text-slate-600 font-mono">© 2024 WEB 2 INC. ALL RIGHTS RESERVED.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
