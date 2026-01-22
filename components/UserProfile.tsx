
import React, { useState, useEffect, useRef } from 'react';
import { User, Video, Edit2, X, Save, Camera, ShoppingBag, Clock, ChevronLeft, LogOut, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { UserProfile as UserType, VideoHistoryItem, Transaction } from '../types';
import { saveUser, getVideoHistory, getUserTransactions, logoutUser } from '../services/storageService';

interface UserProfileProps {
  user: UserType;
  onClose: () => void;
  onUpdate: (u: UserType) => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, onClose, onUpdate }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'ORDERS' | 'HISTORY'>('OVERVIEW');
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [history, setHistory] = useState<VideoHistoryItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHistory(getVideoHistory(user.id));
    setTransactions(getUserTransactions(user.id));
  }, [user.id]);

  const handleSave = () => {
    const updated = { ...user, name };
    saveUser(updated);
    onUpdate(updated);
    setIsEditing(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500000) { 
        alert("Image too large. Please choose an image under 500KB.");
        return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
        const base64String = reader.result as string;
        const updated = { ...user, avatar: base64String };
        saveUser(updated);
        onUpdate(updated);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center md:p-4 bg-black animate-fade-in-up overflow-hidden">
      
      {/* Mobile: Full Screen, Desktop: Modal */}
      <div className="w-full md:max-w-4xl h-full md:h-[85vh] bg-[#0A0A0A] md:border border-white/10 md:rounded-[30px] flex flex-col relative shadow-[0_0_80px_rgba(0,0,0,0.8)]">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-white/5 bg-black/50 backdrop-blur-md sticky top-0 z-20">
             <button onClick={onClose} className="p-2 text-slate-300 hover:bg-white/10 rounded-full"><ChevronLeft /></button>
             <span className="font-bold text-white">Profile</span>
             {/* Changed from logout/reload to simple onClose (Back to Home) as requested */}
             <button onClick={onClose} className="p-2 text-red-400 hover:bg-red-500/10 rounded-full font-bold text-xs uppercase"><X size={20}/></button>
        </div>

        {/* Desktop Close Button - Updated to safely close without reload */}
        <button 
            onClick={onClose} 
            className="hidden md:flex absolute top-6 right-6 z-50 p-2 bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-full transition-all border border-white/5"
        >
            <X size={20} />
        </button>

        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
            
            {/* Sidebar (Desktop) / Header Info (Mobile) */}
            <div className="w-full md:w-72 bg-gradient-to-b from-[#111] to-black md:border-r border-white/5 p-6 md:p-8 flex flex-col items-center text-center shrink-0">
               
               <div className="relative mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <div className="w-24 h-24 md:w-28 md:h-28 rounded-full p-[3px] bg-gradient-to-br from-blue-500 to-purple-500">
                     <div className="w-full h-full rounded-full bg-black overflow-hidden">
                          {user.avatar ? (
                             <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                         ) : (
                            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-white bg-slate-900">
                                {name[0]}
                            </div>
                         )}
                     </div>
                  </div>
                  <div className="absolute bottom-0 right-0 bg-blue-600 p-1.5 rounded-full border-2 border-black">
                     <Camera size={12} className="text-white"/>
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
               </div>

               <div className="mb-6">
                 {isEditing ? (
                   <div className="flex items-center justify-center gap-2">
                      <input 
                        value={name} 
                        onChange={e => setName(e.target.value)}
                        className="bg-white/5 border border-white/20 rounded px-2 py-1 text-white text-sm w-32 text-center focus:border-blue-500 outline-none"
                      />
                      <button onClick={handleSave} className="p-1.5 bg-green-500/20 text-green-400 rounded"><Save size={14}/></button>
                   </div>
                 ) : (
                    <h2 className="text-xl font-bold text-white flex items-center justify-center gap-2" onClick={() => setIsEditing(true)}>
                       {name} <Edit2 size={12} className="text-slate-600 cursor-pointer"/>
                    </h2>
                 )}
                 <p className="text-xs text-slate-500 mt-1">{user.email}</p>
                 <span className={`inline-block mt-3 px-3 py-1 rounded-full text-[10px] font-black border ${user.plan === 'PRO' ? 'bg-blue-600 text-white border-blue-400' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                    {user.plan} MEMBER
                 </span>
               </div>

               {/* Desktop Nav */}
               <div className="hidden md:flex flex-col w-full gap-2 mt-4">
                  <NavButton active={activeTab === 'OVERVIEW'} onClick={() => setActiveTab('OVERVIEW')} icon={<User size={16}/>} label="Overview" />
                  <NavButton active={activeTab === 'ORDERS'} onClick={() => setActiveTab('ORDERS')} icon={<ShoppingBag size={16}/>} label="My Orders" />
                  <NavButton active={activeTab === 'HISTORY'} onClick={() => setActiveTab('HISTORY')} icon={<Video size={16}/>} label="History" />
               </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 bg-[#050505] overflow-y-auto p-4 md:p-10 pb-24 md:pb-10 relative">
                
                {activeTab === 'OVERVIEW' && (
                    <div className="space-y-6 animate-fade-in-up">
                        <h3 className="text-xl font-bold text-white md:hidden mb-4">Dashboard</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <StatCard label="Videos" value={history.length.toString()} icon={<Video className="text-blue-400" size={20}/>} />
                            <StatCard label="Spent" value={`$${transactions.filter(t=>t.status==='APPROVED').reduce((a,b)=>a+parseFloat(b.amount),0).toFixed(0)}`} icon={<ShoppingBag className="text-green-400" size={20}/>} />
                        </div>
                        
                        <div className="bg-[#111] border border-white/5 rounded-2xl p-5">
                            <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">Recent Activity</h4>
                            <div className="space-y-3">
                                {history.slice(0, 5).map((h, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className="w-8 h-8 rounded bg-blue-900/20 flex items-center justify-center text-blue-400 shrink-0">
                                                <Video size={14}/>
                                            </div>
                                            <div className="truncate">
                                                <p className="text-sm text-white font-medium truncate">{h.fileName}</p>
                                                <p className="text-[10px] text-slate-500">{h.language}</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] text-slate-600 whitespace-nowrap">{new Date(h.date).toLocaleDateString()}</span>
                                    </div>
                                ))}
                                {history.length === 0 && <p className="text-slate-500 text-xs text-center">No recent activity.</p>}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'ORDERS' && (
                    <div className="space-y-4 animate-fade-in-up">
                        <h3 className="text-xl font-bold text-white mb-2">My Orders</h3>
                        <div className="space-y-3">
                             {transactions.map(t => (
                                 <div key={t.id} className="bg-[#111] border border-white/5 p-4 rounded-2xl flex items-center justify-between">
                                     <div>
                                         <p className="text-white font-bold text-sm">{t.plan} Subscription</p>
                                         <p className="text-xs text-slate-500 font-mono mt-1">ID: {t.trxId}</p>
                                         <div className="flex items-center gap-2 mt-2">
                                             <span className="text-xs text-slate-400 bg-white/5 px-2 py-0.5 rounded">{t.method}</span>
                                             <span className="text-xs text-white font-bold">${t.amount}</span>
                                         </div>
                                     </div>
                                     <div className="text-right">
                                         <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                                            t.status === 'APPROVED' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                                            t.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
                                            'bg-red-500/10 text-red-400 border border-red-500/20'
                                         }`}>
                                            {t.status === 'APPROVED' && <CheckCircle2 size={10}/>}
                                            {t.status === 'PENDING' && <Clock size={10}/>}
                                            {t.status === 'REJECTED' && <AlertCircle size={10}/>}
                                            {t.status}
                                         </span>
                                         <p className="text-[10px] text-slate-600 mt-2">{new Date(t.date).toLocaleDateString()}</p>
                                     </div>
                                 </div>
                             ))}
                             {transactions.length === 0 && (
                                 <div className="text-center py-10">
                                     <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
                                         <ShoppingBag size={24}/>
                                     </div>
                                     <p className="text-slate-500 text-sm">No orders yet.</p>
                                 </div>
                             )}
                        </div>
                    </div>
                )}

                {activeTab === 'HISTORY' && (
                    <div className="space-y-4 animate-fade-in-up">
                        <h3 className="text-xl font-bold text-white mb-2">Dubbing History</h3>
                         <div className="space-y-3">
                            {history.map(item => (
                                <div key={item.id} className="bg-[#111] border border-white/5 p-4 rounded-2xl">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="text-sm font-bold text-white truncate pr-4">{item.fileName}</h4>
                                        <span className="text-[10px] bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">READY</span>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div className="text-xs text-slate-500">
                                            <p>Lang: <span className="text-slate-300">{item.language}</span></p>
                                            <p className="mt-1">{new Date(item.date).toLocaleString()}</p>
                                        </div>
                                        <button className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-slate-300">
                                            <RefreshCw size={14}/>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* Mobile Bottom Nav */}
        <div className="md:hidden absolute bottom-0 left-0 w-full bg-black/90 backdrop-blur-lg border-t border-white/10 flex justify-around p-3 z-30">
            <MobileNavButton active={activeTab === 'OVERVIEW'} onClick={() => setActiveTab('OVERVIEW')} icon={<User size={20}/>} label="Overview" />
            <MobileNavButton active={activeTab === 'ORDERS'} onClick={() => setActiveTab('ORDERS')} icon={<ShoppingBag size={20}/>} label="Orders" />
            <MobileNavButton active={activeTab === 'HISTORY'} onClick={() => setActiveTab('HISTORY')} icon={<Video size={20}/>} label="History" />
        </div>
      </div>
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label }: any) => (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
        {icon} <span className="font-bold text-sm">{label}</span>
    </button>
);

const MobileNavButton = ({ active, onClick, icon, label }: any) => (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 ${active ? 'text-blue-500' : 'text-slate-500'}`}>
        {icon} <span className="text-[10px] font-bold">{label}</span>
    </button>
);

const StatCard = ({ label, value, icon }: any) => (
    <div className="bg-[#111] p-4 rounded-2xl border border-white/5 flex flex-col justify-between h-24 relative overflow-hidden">
        <div className="absolute top-2 right-2 opacity-20">{icon}</div>
        <div className="text-slate-500 text-xs font-bold uppercase">{label}</div>
        <div className="text-2xl font-black text-white">{value}</div>
    </div>
);
