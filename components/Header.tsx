
import React, { useState, useRef, useEffect } from 'react';
import { Cpu, MoreVertical, CreditCard, User, LogIn, LogOut, ShieldAlert, X, Lock, Sparkles, ArrowRight, UserCheck, Mail, Loader2 } from 'lucide-react';
import { UserProfile } from '../types';
import { login, updateAdminPassword } from '../services/storageService';

interface HeaderProps {
  currentUser: UserProfile | 'ADMIN' | null;
  onOpenPlans: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  onAuthSuccess: (user: UserProfile | 'ADMIN') => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  currentUser, 
  onOpenPlans, 
  onOpenProfile,
  onLoginClick,
  onLogoutClick,
  onAuthSuccess
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Admin Modal States
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminMode, setAdminMode] = useState<'LOGIN' | 'RECOVERY' | 'RESET'>('LOGIN');
  const [isLoading, setIsLoading] = useState(false);
  
  // Login Inputs
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');

  // Recovery Inputs
  const [recUser, setRecUser] = useState('');
  const [recEmail, setRecEmail] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  
  const menuRef = useRef<HTMLDivElement>(null);

  const userPlan = (currentUser && currentUser !== 'ADMIN') ? currentUser.plan : 'FREE';

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const resetAdminModal = () => {
      setShowAdminLogin(false);
      setAdminMode('LOGIN');
      setAdminUsername('');
      setAdminPassword('');
      setRecUser('');
      setRecEmail('');
      setNewAdminPass('');
      setAdminError('');
  }

  const handleAdminAccess = () => {
    setIsMenuOpen(false);
    if (currentUser === 'ADMIN') return;
    
    if (currentUser && !confirm("You are currently logged in as a User. Accessing SKAY Panel requires separate Admin Login. Continue?")) {
        return;
    }
    
    setShowAdminLogin(true);
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    setIsLoading(true);
    try {
        const user = await login(adminUsername, adminPassword);
        if (user === 'ADMIN') {
            resetAdminModal();
            onAuthSuccess('ADMIN');
        } else {
             setAdminError("Not an admin account");
        }
    } catch (err: any) {
        setAdminError("Invalid Admin Credentials");
    } finally {
        setIsLoading(false);
    }
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setAdminError('');

      // Hardcoded validation as requested
      if (recUser === 'Hasan' && recEmail === 'xeno.mart.com@gmail.com') {
          setAdminMode('RESET');
      } else {
          setAdminError("Invalid Identity Verification");
      }
  };

  const handlePasswordReset = (e: React.FormEvent) => {
      e.preventDefault();
      if(newAdminPass.length < 4) {
          setAdminError("Password too short");
          return;
      }
      updateAdminPassword(newAdminPass);
      alert("Admin password updated successfully. Please login.");
      setAdminMode('LOGIN');
      setAdminError('');
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        {/* Top Gradient Line */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between relative">
          
          {/* Logo Section */}
          <div 
            className="flex items-center gap-4 group cursor-pointer select-none touch-manipulation" 
            onClick={() => window.location.reload()}
            onMouseDown={(e) => e.preventDefault()} // Prevents text selection/drag behaviors
            onContextMenu={(e) => e.preventDefault()} // Prevents right-click menu/search
          >
            <div className="relative w-10 h-10 flex items-center justify-center">
              <div className="absolute inset-0 bg-blue-600 rounded-xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
              <div className="relative bg-gradient-to-br from-slate-900 to-black border border-blue-500/30 w-full h-full rounded-xl flex items-center justify-center shadow-inner">
                <Cpu className="w-5 h-5 text-blue-400 group-hover:text-blue-300 transition-colors" />
              </div>
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="text-xl md:text-2xl font-black tracking-tighter text-white leading-none">
                WEB <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">2.0</span>
              </h1>
              <div className="flex items-center gap-2 mt-1">
                 <span className="text-[9px] text-slate-500 font-bold tracking-[0.2em] uppercase">GenAI Dubbing</span>
                 {currentUser && currentUser !== 'ADMIN' && userPlan !== 'FREE' && (
                   <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[9px] font-bold text-amber-400 tracking-wide">
                     <Sparkles size={8} /> {userPlan}
                   </span>
                 )}
                 {currentUser === 'ADMIN' && (
                   <span className="px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-[9px] font-bold text-red-500 tracking-wide">
                     SKAY
                   </span>
                 )}
              </div>
            </div>
          </div>
          
          {/* Right Action Section */}
          <div className="flex items-center gap-4">
            {!currentUser ? (
               <div className="flex items-center gap-3">
                 <button 
                   onClick={onLoginClick}
                   className="hidden md:flex px-6 py-2.5 rounded-full bg-white text-black text-sm font-bold hover:bg-slate-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] items-center gap-2"
                 >
                   Sign In <LogIn size={16} />
                 </button>
                 
                 {/* Mobile Login Icon */}
                 <button onClick={onLoginClick} className="md:hidden p-2 bg-white/10 rounded-full text-white"><LogIn size={20}/></button>

                 <div className="relative" ref={menuRef}>
                    <button 
                      onClick={() => setIsMenuOpen(!isMenuOpen)}
                      className="p-2.5 hover:bg-white/5 rounded-full transition-colors border border-white/5 hover:border-white/20 text-slate-400 hover:text-white"
                    >
                      <MoreVertical size={20} />
                    </button>
                    {isMenuOpen && (
                      <div className="absolute right-0 top-full mt-3 w-56 bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden py-1 animate-fade-in-up origin-top-right">
                         <button 
                          onClick={handleAdminAccess}
                          className="w-full text-left px-5 py-3.5 hover:bg-white/5 flex items-center gap-3 text-sm text-slate-300 transition-colors"
                        >
                          <ShieldAlert className="w-4 h-4 text-red-400" /> SKAY
                        </button>
                      </div>
                    )}
                 </div>
               </div>
            ) : (
              <div className="relative" ref={menuRef}>
                <button 
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="flex items-center gap-3 pl-1 pr-3 py-1 hover:bg-white/5 rounded-full transition-all border border-transparent hover:border-white/10 group"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 p-[2px] shadow-lg shadow-blue-500/20">
                     <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
                        {currentUser !== 'ADMIN' && currentUser.avatar ? (
                            <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <span className="font-bold text-white text-sm">{currentUser === 'ADMIN' ? 'A' : currentUser.name[0]}</span>
                        )}
                     </div>
                  </div>
                  <MoreVertical className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
                </button>

                {isMenuOpen && (
                  <div className="absolute right-0 top-full mt-3 w-64 bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden py-2 animate-fade-in-up origin-top-right">
                      
                      {currentUser !== 'ADMIN' && (
                        <>
                          <div className="px-5 py-3 border-b border-white/5 mb-1">
                            <p className="text-white font-bold text-sm truncate">{currentUser.name}</p>
                            <p className="text-slate-500 text-xs truncate mt-0.5">{currentUser.email}</p>
                          </div>
                          
                          <button 
                            onClick={() => { onOpenProfile(); setIsMenuOpen(false); }}
                            className="w-full text-left px-5 py-3 hover:bg-white/5 flex items-center gap-3 text-sm text-slate-300 transition-colors"
                          >
                            <User className="w-4 h-4 text-blue-400" /> My Profile
                          </button>

                          <button 
                            onClick={() => { onOpenPlans(); setIsMenuOpen(false); }}
                            className="w-full text-left px-5 py-3 hover:bg-white/5 flex items-center gap-3 text-sm text-slate-300 transition-colors"
                          >
                            <CreditCard className="w-4 h-4 text-green-400" /> Billing & Plans
                          </button>
                        </>
                      )}
                      
                       <button 
                        onClick={handleAdminAccess}
                        className="w-full text-left px-5 py-3 hover:bg-white/5 flex items-center gap-3 text-sm text-slate-500 hover:text-red-400 transition-colors"
                      >
                        <ShieldAlert className="w-4 h-4" /> SKAY
                      </button>

                      <div className="h-px bg-white/10 my-2 mx-4"></div>
                      <button 
                        onClick={() => { onLogoutClick(); setIsMenuOpen(false); }}
                        className="w-full text-left px-5 py-3 hover:bg-red-500/10 text-red-400 flex items-center gap-3 text-sm transition-colors font-medium"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ADMIN LOGIN & RECOVERY MODAL */}
      {showAdminLogin && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={resetAdminModal}></div>
           
           <div className="w-full max-w-[280px] bg-[#0F0F0F] border border-red-900/40 rounded-3xl p-6 relative shadow-[0_0_80px_rgba(220,38,38,0.15)] z-10 animate-fade-in-up">
               <button onClick={resetAdminModal} className="absolute top-3 right-3 text-slate-600 hover:text-white transition-colors"><X size={16}/></button>
               
               <div className="text-center mb-6 mt-2">
                  <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mx-auto border border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
                     <ShieldAlert className="w-6 h-6 text-red-500" />
                  </div>
               </div>

               {/* LOGIN VIEW */}
               {adminMode === 'LOGIN' && (
                   <form onSubmit={handleAdminSubmit} className="space-y-3">
                      <div>
                        <input 
                          type="text" 
                          value={adminUsername}
                          onChange={e => setAdminUsername(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-center text-white focus:border-red-500 outline-none transition-all placeholder:text-slate-800 text-sm"
                          autoFocus
                          placeholder="ID"
                        />
                      </div>
                      <div>
                        <input 
                          type="password" 
                          value={adminPassword}
                          onChange={e => setAdminPassword(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-center text-white focus:border-red-500 outline-none transition-all placeholder:text-slate-800 text-sm"
                          placeholder="Pass"
                        />
                      </div>
                      
                      {adminError && <div className="text-red-400 text-[10px] text-center font-bold">{adminError}</div>}

                      <button type="submit" disabled={isLoading} className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-900/20 transition-all flex items-center justify-center">
                         {isLoading ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                      </button>
                      
                      <div className="text-center mt-2">
                        <button 
                            type="button" 
                            onClick={() => { setAdminMode('RECOVERY'); setAdminError(''); }}
                            className="text-[10px] text-slate-600 hover:text-red-400 font-bold uppercase tracking-widest transition-colors"
                        >
                            WEB 2
                        </button>
                      </div>
                   </form>
               )}

               {/* RECOVERY VIEW */}
               {adminMode === 'RECOVERY' && (
                   <form onSubmit={handleRecoverySubmit} className="space-y-3">
                      <p className="text-[10px] text-slate-500 text-center font-bold uppercase mb-2">Identify Verification</p>
                      <div className="relative">
                        <UserCheck size={14} className="absolute left-3 top-3.5 text-slate-600"/>
                        <input 
                          type="text" 
                          value={recUser}
                          onChange={e => setRecUser(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white focus:border-blue-500 outline-none text-xs"
                          placeholder="Username"
                        />
                      </div>
                      <div className="relative">
                        <Mail size={14} className="absolute left-3 top-3.5 text-slate-600"/>
                        <input 
                          type="text" 
                          value={recEmail}
                          onChange={e => setRecEmail(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white focus:border-blue-500 outline-none text-xs"
                          placeholder="Email Address"
                        />
                      </div>

                      {adminError && <div className="text-red-400 text-[10px] text-center font-bold">{adminError}</div>}

                      <button type="submit" className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all text-xs">
                         Verify Identity
                      </button>
                      <button type="button" onClick={() => setAdminMode('LOGIN')} className="w-full py-2 text-[10px] text-slate-500 hover:text-white">
                         Cancel
                      </button>
                   </form>
               )}

               {/* RESET PASSWORD VIEW */}
               {adminMode === 'RESET' && (
                   <form onSubmit={handlePasswordReset} className="space-y-3">
                      <p className="text-[10px] text-green-500 text-center font-bold uppercase mb-2">Identity Verified</p>
                      <div className="relative">
                        <Lock size={14} className="absolute left-3 top-3.5 text-slate-600"/>
                        <input 
                          type="text" 
                          value={newAdminPass}
                          onChange={e => setNewAdminPass(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white focus:border-green-500 outline-none text-xs"
                          placeholder="Set New Password"
                        />
                      </div>

                      {adminError && <div className="text-red-400 text-[10px] text-center font-bold">{adminError}</div>}

                      <button type="submit" className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-all text-xs shadow-lg shadow-green-900/20">
                         Update Password
                      </button>
                   </form>
               )}

           </div>
        </div>
      )}
    </>
  );
};
