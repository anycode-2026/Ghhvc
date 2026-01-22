
import React, { useState } from 'react';
import { X, Copy, Smartphone, CreditCard, Bitcoin, ChevronRight, Loader2, Lock, ShieldCheck, Wallet } from 'lucide-react';
import { PlanType, PaymentMethodType, PaymentMethodConfig } from '../types';
import { getSettings, addTransaction, getCurrentUser } from '../services/storageService';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlan: PlanType | null;
  onConfirmPayment: (plan: PlanType, trxId: string) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, selectedPlan, onConfirmPayment }) => {
  const [showDetailsPopup, setShowDetailsPopup] = useState(false);
  const [methodType, setMethodType] = useState<PaymentMethodType>('MOBILE_BANKING');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodConfig | null>(null);
  
  const [trxId, setTrxId] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  
  const settings = getSettings();
  const user = getCurrentUser();

  if (!isOpen || !selectedPlan) return null;

  // Fix: Find the plan from the array instead of object access
  const planConfig = settings.plans.find(p => p.id === selectedPlan);
  
  if (!planConfig) {
      return null;
  }

  const price = planConfig.priceUSD;
  const bdtPrice = planConfig.priceBDT;

  // Filter available methods based on visibility settings
  const availableMethods = settings.paymentMethods.filter(m => m.isVisible && m.type === methodType);

  const handleMethodSelect = (method: PaymentMethodConfig) => {
      setSelectedMethod(method);
      setShowDetailsPopup(true);
  };

  const handleSubmit = () => {
    if (!trxId) {
      alert("Please enter a Transaction ID");
      return;
    }
    if (!user || user === 'ADMIN' || !selectedMethod) return;

    setIsVerifying(true);
    
    addTransaction({
        id: 'trx_' + Date.now(),
        userId: user.id,
        userName: user.name,
        plan: selectedPlan,
        amount: price,
        method: selectedMethod.name,
        trxId: trxId,
        status: 'PENDING',
        date: new Date().toISOString()
    });

    setTimeout(() => {
      setIsVerifying(false);
      setTrxId('');
      setShowDetailsPopup(false);
      alert("Payment Submitted! Check 'My Orders' for status.");
      onConfirmPayment(selectedPlan, trxId);
    }, 1500);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied!");
  };

  // Helper to get color/icon based on name (Fallbacks for custom methods)
  const getMethodStyle = (name: string) => {
      const n = name.toUpperCase();
      if (n.includes('BKASH')) return { bg: 'bg-[#e2136e]', text: 'text-[#e2136e]' };
      if (n.includes('NAGAD')) return { bg: 'bg-[#f6921e]', text: 'text-[#f6921e]' };
      if (n.includes('ROCKET')) return { bg: 'bg-[#8c3494]', text: 'text-[#8c3494]' };
      if (n.includes('UPAY')) return { bg: 'bg-[#0081c6]', text: 'text-[#0081c6]' };
      if (n.includes('USDT')) return { bg: 'bg-[#26a17b]', text: 'text-[#26a17b]' };
      if (n.includes('BTC')) return { bg: 'bg-[#f7931a]', text: 'text-[#f7931a]' };
      if (n.includes('TRX')) return { bg: 'bg-[#eb0029]', text: 'text-[#eb0029]' };
      return { bg: 'bg-blue-600', text: 'text-blue-400' };
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-xl animate-fade-in" onClick={onClose} />
      
      {/* Main Container */}
      <div className="relative bg-[#050505] border border-white/10 w-full max-w-2xl rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.5)] flex flex-col md:flex-row max-h-[90vh] animate-fade-in-up">
        
        {/* Left Side: Summary Panel */}
        <div className="md:w-1/3 bg-[#0A0A0A] border-b md:border-b-0 md:border-r border-white/5 p-8 flex flex-col relative overflow-hidden">
            {/* Background Gradient */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-blue-900/10 to-transparent pointer-events-none"></div>
            
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Lock size={16} className="text-blue-500"/> Secure Checkout</h2>
            
            <div className="flex-1 space-y-6">
                <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Selected Plan</p>
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10">
                        <div className="text-white font-bold text-lg">{planConfig.name}</div>
                        <div className="text-slate-400 text-xs">Monthly Subscription</div>
                    </div>
                </div>

                <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Amount Due</p>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm text-slate-300">
                            <span>USD Price</span>
                            <span className="font-mono font-bold text-white">${price}</span>
                        </div>
                        <div className="w-full h-px bg-white/5"></div>
                        <div className="flex justify-between items-center text-sm text-blue-300">
                            <span>BDT Price</span>
                            <span className="font-mono font-bold">{bdtPrice} Tk</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/5">
                <div className="flex items-center gap-2 text-[10px] text-slate-500 justify-center">
                    <ShieldCheck size={12}/> 256-bit SSL Encrypted
                </div>
            </div>
        </div>

        {/* Right Side: Payment Methods */}
        <div className="flex-1 p-8 bg-black relative">
            <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors z-10"><X size={18}/></button>
            
            <h3 className="text-xl font-bold text-white mb-6">Select Payment Method</h3>

            {/* Method Tabs */}
            <div className="flex p-1 bg-white/5 rounded-xl mb-6">
                <button 
                    onClick={() => setMethodType('MOBILE_BANKING')} 
                    className={`flex-1 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${methodType === 'MOBILE_BANKING' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                >
                    <Smartphone size={16} /> Mobile Banking
                </button>
                <button 
                    onClick={() => setMethodType('CRYPTO')} 
                    className={`flex-1 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${methodType === 'CRYPTO' ? 'bg-green-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                >
                    <Wallet size={16} /> Crypto / USDT
                </button>
            </div>

            {/* Provider Grid */}
            <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[300px] pr-1 scrollbar-hide">
                {availableMethods.map((m) => {
                     const style = getMethodStyle(m.name);
                     return (
                        <button 
                            key={m.id} 
                            onClick={() => handleMethodSelect(m)}
                            className={`group relative p-4 rounded-xl bg-white/[0.02] border border-white/10 hover:bg-white/5 flex items-center justify-between transition-all duration-300 hover:border-${style.text.split('-')[1]}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs text-white shadow-inner ${style.bg}`}>
                                    {m.type === 'CRYPTO' && m.name.includes('USDT') ? '₮' : m.type === 'CRYPTO' && m.name.includes('BTC') ? <Bitcoin size={16}/> : m.name[0]}
                                </div>
                                <div className="text-left">
                                    <p className="text-white font-bold text-sm">{m.name}</p>
                                    <p className="text-[10px] text-slate-500">{m.type === 'MOBILE_BANKING' ? 'Personal Account' : 'Direct Transfer'}</p>
                                </div>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-500 group-hover:bg-white group-hover:text-black transition-colors">
                                <ChevronRight size={16}/>
                            </div>
                        </button>
                     );
                })}
                {availableMethods.length === 0 && (
                    <div className="text-center py-8 text-slate-500 text-sm">
                        No payment methods available for this category.
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* FINAL POPUP: Payment Details & Input (NO QR CODE) */}
      {showDetailsPopup && selectedMethod && (
        <div className="absolute inset-0 z-[120] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-fade-in-up">
            <div className="bg-[#0A0A0A] w-full max-w-sm rounded-[30px] border border-white/10 p-8 relative shadow-[0_0_100px_rgba(0,0,0,0.8)]">
                <button onClick={() => setShowDetailsPopup(false)} className="absolute top-5 right-5 p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors"><X size={18} className="text-slate-400"/></button>
                
                <div className="text-center mb-6">
                    <h3 className="text-2xl font-black text-white">Send Payment</h3>
                    <div className="flex items-center justify-center gap-2 mt-2 bg-white/5 py-1 px-3 rounded-full mx-auto w-fit">
                        <span className="text-xs text-slate-400">Total:</span>
                        <span className="text-sm font-bold text-white">${price}</span>
                        <span className="text-xs text-slate-600">|</span>
                        <span className="text-sm font-bold text-blue-400">{bdtPrice} BDT</span>
                    </div>
                </div>

                <div className="bg-black border border-white/10 p-5 rounded-2xl mb-6 relative group text-center">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">
                        {selectedMethod.name} {selectedMethod.type === 'MOBILE_BANKING' ? 'Number' : 'Wallet'}
                    </p>
                    <div className="flex items-center justify-center gap-3">
                        <span className={`text-sm font-mono font-bold break-all leading-tight ${selectedMethod.type === 'MOBILE_BANKING' ? 'text-blue-400' : 'text-green-400'}`}>
                             {selectedMethod.value}
                        </span>
                    </div>
                    <button 
                        onClick={() => copyToClipboard(selectedMethod.value)}
                        className="mt-3 flex items-center justify-center gap-2 w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-slate-300 transition-colors"
                    >
                        <Copy size={12}/> Copy to Clipboard
                    </button>
                </div>

                <div className="space-y-4">
                    <div>
                        <input 
                            type="text" 
                            value={trxId}
                            onChange={(e) => setTrxId(e.target.value)}
                            placeholder="Paste Transaction ID / Hash"
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white outline-none focus:border-blue-500 text-center font-mono placeholder:text-slate-700 text-sm transition-all focus:bg-white/10"
                        />
                    </div>
                    
                    <button 
                        onClick={handleSubmit}
                        disabled={isVerifying || !trxId}
                        className="w-full py-4 bg-white text-black hover:bg-slate-200 rounded-xl font-black text-sm shadow-[0_0_20px_rgba(255,255,255,0.1)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                         {isVerifying ? <Loader2 className="animate-spin" /> : "Verify & Submit Order"}
                    </button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};
