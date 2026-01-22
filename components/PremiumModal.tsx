
import React from 'react';
import { X, Check, Zap, Crown, ShieldCheck, Star, Sparkles, Gem } from 'lucide-react';
import { PlanType } from '../types';
import { getSettings } from '../services/storageService';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPlan: (plan: PlanType) => void;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, onSelectPlan }) => {
  const settings = getSettings();

  if (!isOpen) return null;

  // Helper to get dynamic styles based on index to ensure every new plan looks premium
  const getPlanStyle = (index: number, id: string) => {
      const isFree = id === 'FREE';
      
      if (isFree) {
          return {
              container: "border border-white/10 rounded-2xl p-6 bg-white/5 flex flex-col order-first",
              button: "w-full py-3 rounded-xl bg-white/5 text-slate-400 font-bold text-sm cursor-not-allowed",
              titleColor: "text-slate-300",
              iconColor: "text-slate-400",
              icon: null,
              highlight: false
          };
      }

      // Cycle through premium themes for custom plans
      const themes = [
          { // 1: Blue (Pro style)
              border: "border-blue-500", 
              bg: "bg-blue-900/10", 
              btn: "bg-blue-600 hover:bg-blue-500 shadow-blue-900/50", 
              text: "text-blue-300", 
              check: "text-blue-400" 
          },
          { // 2: Purple (Business style)
              border: "border-purple-500/50", 
              bg: "bg-purple-900/5", 
              btn: "bg-purple-600 hover:bg-purple-500 shadow-purple-900/50", 
              text: "text-purple-300", 
              check: "text-purple-400" 
          },
          { // 3: Amber (Gold style)
              border: "border-amber-500/50", 
              bg: "bg-amber-900/5", 
              btn: "bg-amber-600 hover:bg-amber-500 shadow-amber-900/50", 
              text: "text-amber-300", 
              check: "text-amber-400" 
          },
          { // 4: Emerald (Green style)
              border: "border-emerald-500/50", 
              bg: "bg-emerald-900/5", 
              btn: "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/50", 
              text: "text-emerald-300", 
              check: "text-emerald-400" 
          },
          { // 5: Rose (Red style)
              border: "border-rose-500/50", 
              bg: "bg-rose-900/5", 
              btn: "bg-rose-600 hover:bg-rose-500 shadow-rose-900/50", 
              text: "text-rose-300", 
              check: "text-rose-400" 
          }
      ];

      // Use modulus to cycle themes for unlimited plans (offset by 1 to skip 0 index logic)
      const theme = themes[(index - 1) % themes.length] || themes[0];
      
      return {
          container: `relative border-2 ${theme.border} rounded-2xl p-6 ${theme.bg} flex flex-col transform md:hover:-translate-y-2 transition-transform duration-300 shadow-[0_0_30px_rgba(0,0,0,0.3)]`,
          button: `w-full py-3 rounded-xl ${theme.btn} text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2`,
          titleColor: theme.text,
          iconColor: theme.check,
          icon: index === 1 ? <Zap className="w-4 h-4 fill-current"/> : index === 2 ? <Crown className="w-4 h-4 fill-current"/> : <Star className="w-4 h-4 fill-current"/>,
          highlight: index === 1 // Highlight the second plan (usually PRO)
      };
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative bg-slate-900 border border-blue-500/30 w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 md:p-8 text-center border-b border-white/5 bg-gradient-to-b from-blue-900/20 to-transparent">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-300" />
          </button>
          <h2 className="text-3xl font-black text-white mb-2">Upgrade Your Limit</h2>
          <p className="text-slate-400">Select a plan that suits your needs. Unlocks instantly.</p>
        </div>

        {/* Plans Grid */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 grid md:grid-cols-3 gap-6">
          
          {settings.plans.map((plan, index) => {
              const style = getPlanStyle(index, plan.id);
              const isFree = plan.id === 'FREE';

              return (
                  <div key={plan.id} className={style.container}>
                    {style.highlight && (
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg border border-blue-400">
                        RECOMMENDED
                        </div>
                    )}
                    <div className="mb-4">
                        <h3 className={`text-xl font-bold ${style.titleColor} flex items-center gap-2`}>
                            {style.icon}
                            {plan.name}
                        </h3>
                        <p className="text-4xl font-black text-white mt-2">
                            ${plan.priceUSD}
                            <span className="text-sm font-normal text-slate-400">/{plan.duration}</span>
                        </p>
                        <p className="text-xs text-slate-500 font-mono mt-1">Approx. {plan.priceBDT} BDT</p>
                    </div>
                    
                    <ul className="space-y-3 mb-8 flex-1">
                        <li className={`flex gap-2 text-sm text-white`}>
                            <Check className={`w-4 h-4 ${isFree ? 'text-slate-500' : style.iconColor}`} /> 
                            <span className={isFree ? 'text-slate-300' : 'font-bold'}>{plan.limit} Videos / Day</span>
                        </li>
                        {plan.features.map((feat, idx) => (
                            <li key={idx} className="flex gap-2 text-sm text-slate-300">
                                <Check className={`w-4 h-4 ${isFree ? 'text-slate-500' : style.iconColor}`} /> 
                                {feat}
                            </li>
                        ))}
                    </ul>
                    
                    <button 
                        disabled={isFree}
                        onClick={() => !isFree && onSelectPlan(plan.id)}
                        className={style.button}
                    >
                        {isFree ? "Current Plan" : (
                            <>
                                <Sparkles size={16} /> Buy {plan.name}
                            </>
                        )}
                    </button>
                </div>
              )
          })}

        </div>
        
        <div className="bg-black/40 p-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
           <ShieldCheck className="w-3 h-3" /> Secure International Payment • Instant Activation
        </div>
      </div>
    </div>
  );
};
