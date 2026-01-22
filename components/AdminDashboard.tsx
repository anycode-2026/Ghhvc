
import React, { useState, useEffect, useRef } from 'react';
import { BarChart3, Users, CreditCard, Settings, Check, X, LogOut, Save, Activity, Search, Shield, Smartphone, Bitcoin, Share2, Type, Trash2, Key, Pin, Ban, Lock, AlertTriangle, Layers, Eye, EyeOff, Plus, Laptop, MessageSquare, RefreshCw, Send, Image as ImageIcon, ChevronLeft, Globe, Facebook, Instagram, Twitter } from 'lucide-react';
import { getUsers, getTransactions, updateTransactionStatus, getSettings, saveSettings, deleteUser, changeUserPassword, toggleUserPin, toggleUserBan, deleteTransaction, getAdminSessions, blockDevice, clearAllData, recoverAllData, getChats, sendChatMessage } from '../services/storageService';
import { UserProfile, Transaction, GlobalSettings, PlanType, PaymentMethodConfig, PaymentMethodType, AdminSession, ChatMessage, PlanDetails } from '../types';

interface AdminDashboardProps {
  onLogout: () => void;
}

const StatCard = ({ title, value, icon, trend, color, isLive }: { title: string, value: string, icon: React.ReactNode, trend: string, color: 'green' | 'blue' | 'purple', isLive?: boolean }) => {
    const colors = {
        green: { text: 'text-green-400', bg: 'bg-green-500/10' },
        blue: { text: 'text-blue-400', bg: 'bg-blue-500/10' },
        purple: { text: 'text-purple-400', bg: 'bg-purple-500/10' }
    };
    
    const theme = colors[color] || colors.blue;

    return (
        <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-white/10 transition-all">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{title}</p>
                    <div className="flex items-center gap-2">
                        <h3 className="text-2xl md:text-3xl font-black text-white">{value}</h3>
                        {isLive && (
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                            </span>
                        )}
                    </div>
                </div>
                <div className={`p-3 rounded-xl ${theme.bg} ${theme.text}`}>
                    {icon}
                </div>
            </div>
            <div className={`text-xs font-bold ${theme.text} flex items-center gap-1`}>
                {trend}
            </div>
        </div>
    );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'DASH' | 'USERS' | 'PAYMENTS' | 'SETTINGS' | 'SECURITY' | 'SUPPORT'>('DASH');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setLocalSettings] = useState<GlobalSettings>(getSettings());
  const [adminSessions, setAdminSessions] = useState<AdminSession[]>([]);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [realTimeVisitors, setRealTimeVisitors] = useState(1);

  // Modals State
  const [showPasswordModal, setShowPasswordModal] = useState<string | null>(null); // userId
  const [newPassword, setNewPassword] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null); // userId
  const [showTransactionDeleteConfirm, setShowTransactionDeleteConfirm] = useState<string | null>(null); // trxId
  const [showDataClearConfirm, setShowDataClearConfirm] = useState(false);
  const [showDataRecoverConfirm, setShowDataRecoverConfirm] = useState(false);

  // New Plan State
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [newPlan, setNewPlan] = useState<Partial<PlanDetails>>({ features: [] });
  
  // Payment Method Modal State
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [newPaymentName, setNewPaymentName] = useState('');
  const [newPaymentType, setNewPaymentType] = useState<PaymentMethodType>('MOBILE_BANKING');
  const [newPaymentValue, setNewPaymentValue] = useState('');
  const [deletePaymentConfirm, setDeletePaymentConfirm] = useState<string | null>(null); // Payment ID

  // Support Chat
  const [replyText, setReplyText] = useState('');
  const [activeChatUser, setActiveChatUser] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initial Data Load
  useEffect(() => {
    const initData = () => {
        setUsers(getUsers());
        setTransactions(getTransactions());
        setLocalSettings(getSettings()); // Load settings ONLY once on mount
        setAdminSessions(getAdminSessions());
        setChats(getChats());

        // Simulated Live Visitors
        const u = getUsers();
        const base = 1; 
        const randomActive = Math.floor(Math.random() * (u.length > 5 ? 3 : 1));
        setRealTimeVisitors(base + randomActive);
    };
    initData();
  }, []);

  // Polling for LIVE data (Users, Transactions, Chats) - BUT NOT SETTINGS
  useEffect(() => {
    const interval = setInterval(() => {
      setUsers(getUsers());
      setTransactions(getTransactions());
      // setLocalSettings(getSettings()); <--- REMOVED to prevent overwrite
      setAdminSessions(getAdminSessions());
      setChats(getChats());
      
      const u = getUsers();
      const base = 1;
      const randomActive = Math.floor(Math.random() * (u.length > 5 ? 3 : 1));
      setRealTimeVisitors(base + randomActive);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
      if (activeChatUser) {
          chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
  }, [chats, activeChatUser]);

  const handleApproval = (id: string, status: 'APPROVED' | 'REJECTED') => {
    updateTransactionStatus(id, status);
    setTransactions(getTransactions());
  };

  const confirmDeleteTransaction = () => {
      if(showTransactionDeleteConfirm) {
          deleteTransaction(showTransactionDeleteConfirm);
          setTransactions(getTransactions());
          setShowTransactionDeleteConfirm(null);
      }
  }

  const handleSaveSettings = () => {
    saveSettings(settings);
    const btn = document.getElementById('save-btn');
    if(btn) {
        const originalText = btn.innerText;
        btn.innerText = "Settings Saved!";
        setTimeout(() => btn.innerText = originalText, 2000);
    }
  };

  const handleBlockSession = (deviceId: string) => {
      if(confirm("BLOCK DEVICE: The user will be immediately logged out and unable to visit the site. Confirm?")) {
          blockDevice(deviceId);
          setAdminSessions(getAdminSessions());
      }
  };

  const handleClearData = () => {
      clearAllData();
      window.location.reload();
  }

  const handleRecoverData = () => {
      if(recoverAllData()){
          alert("Data recovered successfully.");
          window.location.reload();
      } else {
          alert("No backup found.");
      }
      setShowDataRecoverConfirm(false);
  }

  // Plan Management
  const handleAddNewPlan = () => {
      if(!newPlan.name || !newPlan.priceUSD) {
          alert("Name and Price are required");
          return;
      }
      const planId = newPlan.name.toUpperCase().replace(/\s/g, '_');
      const finalPlan: PlanDetails = {
          id: planId,
          name: newPlan.name || 'New Plan',
          priceUSD: newPlan.priceUSD || '0',
          priceBDT: newPlan.priceBDT || '0',
          limit: newPlan.limit !== undefined ? newPlan.limit : 10,
          duration: newPlan.duration || 'Monthly',
          features: newPlan.features || []
      };
      
      const updatedPlans = [...settings.plans, finalPlan];
      setLocalSettings({...settings, plans: updatedPlans});
      saveSettings({...settings, plans: updatedPlans}); // Auto save
      setShowAddPlan(false);
      setNewPlan({ features: [] });
  }

  const deletePlan = (index: number) => {
      if(confirm("Delete this plan?")) {
          const updatedPlans = settings.plans.filter((_, i) => i !== index);
          setLocalSettings({...settings, plans: updatedPlans});
      }
  }

  // Chat
  const handleSendReply = () => {
      if(!activeChatUser || !replyText) return;
      
      const msg: ChatMessage = {
          id: Date.now().toString(),
          sender: 'ADMIN',
          userId: activeChatUser,
          text: replyText,
          timestamp: new Date().toISOString(),
          read: false
      };
      sendChatMessage(msg);
      setChats(getChats());
      setReplyText('');
  }

  // Payment Gateway Management
  const handleTogglePaymentVisibility = (id: string) => {
      const updatedMethods = settings.paymentMethods.map(m => 
          m.id === id ? { ...m, isVisible: !m.isVisible } : m
      );
      setLocalSettings({ ...settings, paymentMethods: updatedMethods });
  };

  const handleDeletePaymentMethod = () => {
      if (deletePaymentConfirm) {
          const updatedMethods = settings.paymentMethods.filter(m => m.id !== deletePaymentConfirm);
          setLocalSettings({ ...settings, paymentMethods: updatedMethods });
          setDeletePaymentConfirm(null);
      }
  };

  const handleAddPaymentMethod = () => {
      if (!newPaymentName || !newPaymentValue) {
          alert("Please fill all fields");
          return;
      }
      const newMethod: PaymentMethodConfig = {
          id: 'pm_' + Date.now(),
          name: newPaymentName.toUpperCase(),
          type: newPaymentType,
          value: newPaymentValue,
          isVisible: true
      };
      setLocalSettings({
          ...settings,
          paymentMethods: [...settings.paymentMethods, newMethod]
      });
      setShowAddPaymentModal(false);
      setNewPaymentName('');
      setNewPaymentValue('');
  };

  // User Actions
  const handlePinUser = (userId: string) => {
      toggleUserPin(userId);
      setUsers(getUsers()); // Refresh to re-sort
  };

  const handleBanUser = (userId: string) => {
      toggleUserBan(userId);
      setUsers(getUsers());
  };

  const handleDeleteUser = () => {
      if (showDeleteConfirm) {
          deleteUser(showDeleteConfirm);
          setUsers(getUsers());
          setShowDeleteConfirm(null);
      }
  };

  const handleChangePassword = () => {
      if (showPasswordModal && newPassword) {
          changeUserPassword(showPasswordModal, newPassword);
          setNewPassword('');
          setShowPasswordModal(null);
          alert("Password changed successfully.");
      }
  };

  // Plan & Text editing helper
  const handlePlanChange = (index: number, field: string, value: any) => {
      const updatedPlans = [...settings.plans];
      updatedPlans[index] = { ...updatedPlans[index], [field]: value };
      setLocalSettings(prev => ({ ...prev, plans: updatedPlans }));
  };

  const handleTextChange = (field: keyof typeof settings.textContent, value: string) => {
      setLocalSettings(prev => ({
          ...prev,
          textContent: { ...prev.textContent, [field]: value }
      }));
  };
  
  const handleSocialChange = (field: keyof typeof settings.socialLinks, value: string) => {
      setLocalSettings(prev => ({
          ...prev,
          socialLinks: { ...prev.socialLinks, [field]: value }
      }));
  };

  const totalProfit = transactions
    .filter(t => t.status === 'APPROVED')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  
  const pendingCount = transactions.filter(t => t.status === 'PENDING').length;

  // Responsive Nav Button
  const NavButton = ({ tab, icon, label, badge }: { tab: typeof activeTab, icon: any, label: string, badge?: number }) => (
    <button 
        onClick={() => setActiveTab(tab)}
        className={`
            relative flex items-center justify-center md:justify-start gap-2 px-4 py-3 rounded-full md:rounded-xl font-bold transition-all duration-300
            ${activeTab === tab 
                ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]' 
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}
            min-w-[50px] md:w-full md:min-w-0 flex-shrink-0
        `}
    >
        {icon}
        <span className="hidden md:inline">{label}</span>
        <span className={`md:hidden text-xs ${activeTab === tab ? 'inline-block' : 'hidden'}`}>{label}</span>
        
        {badge ? (
            <span className="absolute -top-1 -right-1 md:top-auto md:right-4 md:static bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full animate-pulse border border-black">
                {badge}
            </span>
        ) : null}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex flex-col md:flex-row overflow-hidden selection:bg-blue-500/30">
      
      {/* BACKGROUND EFFECTS */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-600/5 rounded-full blur-[80px]"></div>
      </div>

      {/* --- DESKTOP SIDEBAR / MOBILE HEADER --- */}
      <div className="z-50 w-full md:w-72 bg-black/80 md:bg-black/40 backdrop-blur-xl border-b md:border-b-0 md:border-r border-white/5 flex flex-col md:h-screen sticky top-0 md:relative">
        
        {/* Header Branding */}
        <div className="p-4 md:p-8 flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tighter flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
                    <Shield size={20} className="text-white" />
                </div>
                <div>
                   <span className="block text-[10px] text-blue-400 font-mono tracking-widest uppercase">Admin Panel</span>
                   SKAY CONTROL
                </div>
            </h2>
            <button onClick={onLogout} className="md:hidden p-2 bg-red-500/10 text-red-400 rounded-full hover:bg-red-500/20">
               <LogOut size={18} />
            </button>
        </div>
        
        {/* Navigation Tabs */}
        <nav className="flex-1 px-4 md:px-6 overflow-x-auto md:overflow-visible pb-4 md:pb-0 scrollbar-hide flex flex-row md:flex-col gap-3">
          <NavButton tab="DASH" icon={<BarChart3 size={18} />} label="Overview" />
          <NavButton tab="PAYMENTS" icon={<CreditCard size={18} />} label="Payments" badge={pendingCount} />
          <NavButton tab="USERS" icon={<Users size={18} />} label="Users" />
          <NavButton tab="SETTINGS" icon={<Settings size={18} />} label="Settings" />
          <NavButton tab="SECURITY" icon={<Lock size={18} />} label="Security" />
          <NavButton tab="SUPPORT" icon={<MessageSquare size={18} />} label="Support" badge={chats.filter(c => c.sender === 'USER' && !c.read).length} />
        </nav>

        {/* Desktop Logout Button */}
        <div className="hidden md:block p-6 border-t border-white/5">
          <button 
            onClick={onLogout} 
            className="w-full py-4 rounded-xl border border-red-500/10 bg-red-500/5 hover:bg-red-500/10 text-red-500 font-bold text-sm flex items-center justify-center gap-3 transition-all hover:scale-[1.02]"
          >
            <LogOut size={18} /> 
            Exit Portal
          </button>
        </div>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="flex-1 relative h-[calc(100vh-80px)] md:h-screen overflow-y-auto scroll-smooth z-10">
        <div className="max-w-7xl mx-auto p-4 md:p-10 pb-24 md:pb-10">
            
            {/* Page Header */}
            <div className="mb-8 mt-2 md:mt-0">
                <h1 className="text-3xl md:text-4xl font-black text-white mb-2">{activeTab === 'DASH' ? 'Dashboard' : activeTab === 'SECURITY' ? 'Security' : activeTab.charAt(0) + activeTab.slice(1).toLowerCase()}</h1>
                <p className="text-slate-500 text-sm md:text-base">Manage application data and configuration.</p>
            </div>

            {/* --- DASHBOARD VIEW --- */}
            {activeTab === 'DASH' && (
                <div className="space-y-6 animate-fade-in-up">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                        <StatCard 
                            title="Total Revenue" 
                            value={`$${totalProfit.toFixed(2)}`} 
                            icon={<CreditCard className="text-green-400" size={28}/>} 
                            trend="+12% growth" 
                            color="green" 
                        />
                        <StatCard 
                            title="Total Users" 
                            value={users.length.toString()} 
                            icon={<Users className="text-blue-400" size={28}/>} 
                            trend={`${users.filter(u => new Date(u.joinedAt).getDate() === new Date().getDate()).length} new today`} 
                            color="blue" 
                        />
                        <StatCard 
                            title="Active Visitors" 
                            value={realTimeVisitors.toString()} 
                            icon={<Activity className="text-purple-400" size={28}/>} 
                            trend="Live Status" 
                            color="purple" 
                            isLive
                        />
                    </div>
                    
                    {/* ... (Existing Dashboard Code) ... */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {/* Recent Transactions List */}
                        <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl p-6 relative overflow-hidden">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-lg flex items-center gap-2"><CreditCard size={18} className="text-slate-400"/> Recent Transactions</h3>
                                <button onClick={() => setActiveTab('PAYMENTS')} className="text-xs text-blue-400 font-bold hover:underline">View All</button>
                            </div>
                            <div className="space-y-3">
                                {transactions.slice(0, 5).map(t => (
                                    <div key={t.id} className="flex items-center justify-between p-4 bg-white/[0.02] rounded-2xl border border-white/5 hover:bg-white/[0.05] transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shadow-inner ${t.plan === 'PRO' ? 'bg-blue-600' : 'bg-purple-600'}`}>
                                                {t.plan[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-white">{t.userName}</p>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{t.method}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`block text-sm font-bold ${t.status === 'APPROVED' ? 'text-green-400' : 'text-slate-400'}`}>${t.amount}</span>
                                        </div>
                                    </div>
                                ))}
                                {transactions.length === 0 && <p className="text-slate-500 text-sm text-center py-4">No data available.</p>}
                            </div>
                        </div>

                        {/* Recent Users List */}
                        <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl p-6 relative overflow-hidden">
                             <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-lg flex items-center gap-2"><Users size={18} className="text-slate-400"/> Registered Users</h3>
                                <button onClick={() => setActiveTab('USERS')} className="text-xs text-blue-400 font-bold hover:underline">View All</button>
                            </div>
                             <div className="space-y-3">
                                {users.slice(0, 5).map(u => (
                                    <div key={u.id} className="flex items-center justify-between p-4 bg-white/[0.02] rounded-2xl border border-white/5 hover:bg-white/[0.05] transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm text-slate-400 font-bold">
                                                {u.name[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-white flex items-center gap-1">
                                                    {u.name} {u.isPinned && <Pin size={10} className="text-yellow-500 fill-current"/>}
                                                </p>
                                                <p className="text-[10px] text-slate-500">{u.email}</p>
                                            </div>
                                        </div>
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded ${u.plan === 'FREE' ? 'bg-slate-800 text-slate-400' : 'bg-blue-900/30 text-blue-400'}`}>{u.plan}</span>
                                    </div>
                                ))}
                                {users.length === 0 && <p className="text-slate-500 text-sm text-center py-4">No users found.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- USERS VIEW --- */}
            {activeTab === 'USERS' && (
                 <div className="animate-fade-in-up bg-[#0A0A0A] border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                    <div className="p-6 border-b border-white/5 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div className="relative w-full md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                            <input 
                                placeholder="Search users..." 
                                className="w-full bg-black border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:border-blue-500 outline-none"
                            />
                        </div>
                        <div className="text-xs text-slate-500 font-bold">
                            Total Users: {users.length}
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left whitespace-nowrap">
                            <thead className="bg-white/[0.02] border-b border-white/5 text-[10px] uppercase text-slate-500 font-bold tracking-wider">
                                <tr>
                                    <th className="p-6">User Profile</th>
                                    <th className="p-6">Status / Plan</th>
                                    <th className="p-6">Joined</th>
                                    <th className="p-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-sm">
                                {users.map(u => (
                                    <tr key={u.id} className={`hover:bg-white/[0.02] transition-colors ${u.isBanned ? 'opacity-50 grayscale' : ''}`}>
                                        <td className="p-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold overflow-hidden">
                                                    {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover"/> : u.name[0]}
                                                </div>
                                                <div>
                                                    <p className="text-white font-bold flex items-center gap-2">
                                                        {u.name}
                                                        {u.isPinned && <Pin size={12} className="text-yellow-500 fill-current"/>}
                                                        {u.isBanned && <span className="text-[10px] bg-red-500 text-white px-1 rounded">BANNED</span>}
                                                    </p>
                                                    <p className="text-xs text-slate-500">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold border ${u.plan === 'FREE' ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-blue-900/30 text-blue-400 border-blue-500/30'}`}>
                                                {u.plan}
                                            </span>
                                        </td>
                                        <td className="p-6 text-slate-400 text-xs">
                                            {new Date(u.joinedAt).toLocaleDateString()}
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handlePinUser(u.id)}
                                                    className={`p-2 rounded-lg transition-colors ${u.isPinned ? 'bg-yellow-500/20 text-yellow-500' : 'bg-white/5 text-slate-500 hover:text-white'}`}
                                                    title="Pin User"
                                                >
                                                    <Pin size={16}/>
                                                </button>
                                                <button 
                                                    onClick={() => setShowPasswordModal(u.id)}
                                                    className="p-2 bg-white/5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                                    title="Reset Password"
                                                >
                                                    <Key size={16}/>
                                                </button>
                                                <button 
                                                    onClick={() => handleBanUser(u.id)}
                                                    className={`p-2 rounded-lg transition-colors ${u.isBanned ? 'bg-red-500 text-white' : 'bg-white/5 text-slate-500 hover:text-red-400'}`}
                                                    title={u.isBanned ? "Unban User" : "Ban User"}
                                                >
                                                    <Ban size={16}/>
                                                </button>
                                                <button 
                                                    onClick={() => setShowDeleteConfirm(u.id)}
                                                    className="p-2 bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                                    title="Delete User"
                                                >
                                                    <Trash2 size={16}/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {users.length === 0 && <div className="p-10 text-center text-slate-500">No users found.</div>}
                            </tbody>
                        </table>
                    </div>
                 </div>
            )}

            {/* --- SUPPORT / LIVE CHAT (RECOVERED & RESPONSIVE) --- */}
            {activeTab === 'SUPPORT' && (
                <div className="animate-fade-in-up h-[calc(100vh-180px)] md:h-[600px] bg-[#0A0A0A] border border-white/5 rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl">
                    
                    {/* User List (Hidden on Mobile if Chat Open) */}
                    <div className={`w-full md:w-1/3 border-b md:border-b-0 md:border-r border-white/5 bg-black/40 flex flex-col ${activeChatUser ? 'hidden md:flex' : 'flex'}`}>
                        <div className="p-4 border-b border-white/5 bg-black/50 backdrop-blur-sm sticky top-0 z-10">
                            <h3 className="font-bold text-white flex items-center gap-2"><MessageSquare size={16}/> Live Conversations</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            {users.map(u => {
                                const userChats = chats.filter(c => c.userId === u.id);
                                const lastMsg = userChats.length > 0 ? userChats[userChats.length-1] : null;
                                if (!lastMsg) return null; // Only show users with chats

                                const unreadCount = userChats.filter(c => c.sender === 'USER' && !c.read).length;

                                return (
                                    <div 
                                        key={u.id} 
                                        onClick={() => setActiveChatUser(u.id)}
                                        className={`p-4 border-b border-white/5 cursor-pointer hover:bg-white/5 transition-colors ${activeChatUser === u.id ? 'bg-blue-900/20 border-l-2 border-l-blue-500' : ''}`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <p className={`text-sm font-bold ${unreadCount > 0 ? 'text-white' : 'text-slate-300'}`}>{u.name}</p>
                                            <span className="text-[10px] text-slate-500">{new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <p className={`text-xs truncate max-w-[180px] ${unreadCount > 0 ? 'text-white font-medium' : 'text-slate-500'}`}>
                                                {lastMsg.sender === 'ADMIN' ? 'You: ' : ''}{lastMsg.image ? '[Image Sent]' : lastMsg.text}
                                            </p>
                                            {unreadCount > 0 && <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
                                        </div>
                                    </div>
                                )
                            })}
                            {chats.length === 0 && <div className="p-6 text-center text-slate-500 text-xs">No active chats.</div>}
                        </div>
                    </div>

                    {/* Chat Window (Visible on Mobile if User Selected) */}
                    <div className={`flex-1 flex flex-col bg-black/20 ${!activeChatUser ? 'hidden md:flex' : 'flex'}`}>
                        {activeChatUser ? (
                            <>
                                {/* Chat Header */}
                                <div className="p-4 border-b border-white/5 bg-black flex items-center gap-3">
                                    <button onClick={() => setActiveChatUser(null)} className="md:hidden p-2 text-slate-400 hover:text-white"><ChevronLeft size={20}/></button>
                                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white">
                                        {users.find(u => u.id === activeChatUser)?.name[0]}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-white">{users.find(u => u.id === activeChatUser)?.name}</p>
                                        <p className="text-[10px] text-slate-500">{users.find(u => u.id === activeChatUser)?.email}</p>
                                    </div>
                                </div>

                                {/* Messages Area */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/50">
                                    {chats.filter(c => c.userId === activeChatUser).map((c, i) => (
                                        <div key={i} className={`flex ${c.sender === 'ADMIN' ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[75%] rounded-2xl p-3 text-sm shadow-sm ${c.sender === 'ADMIN' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-[#1a1a1a] border border-white/10 text-slate-200 rounded-bl-none'}`}>
                                                {c.image && <img src={c.image} className="w-full rounded-lg mb-2" alt="upload"/>}
                                                <p>{c.text}</p>
                                                <p className="text-[9px] opacity-60 mt-1 text-right">{new Date(c.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={chatEndRef} />
                                </div>
                                
                                {/* Input Area */}
                                <div className="p-4 bg-black border-t border-white/5 flex gap-2">
                                    <input 
                                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
                                        placeholder="Type reply..."
                                        value={replyText}
                                        onChange={e => setReplyText(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleSendReply()}
                                    />
                                    <button onClick={handleSendReply} className="p-3 bg-blue-600 rounded-xl hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20"><Send size={18}/></button>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                                <MessageSquare size={48} className="mb-4 opacity-20"/>
                                <p className="text-sm">Select a conversation to start chatting.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

             {/* --- SETTINGS VIEW (UPDATED WITH CUSTOMIZATION) --- */}
             {activeTab === 'SETTINGS' && (
                <div className="animate-fade-in-up max-w-4xl mx-auto pb-10">
                    <div className="space-y-8">
                        
                         {/* 1. SITE CONTENT & BRANDING (NEW SECTION) */}
                         <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl p-6 md:p-10 shadow-xl">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-6">
                                <Globe size={16} /> Site Customization
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Hero Title (Main Heading)</label>
                                    <textarea 
                                        rows={2}
                                        value={settings.textContent.heroTitle}
                                        onChange={e => handleTextChange('heroTitle', e.target.value)}
                                        className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-white focus:border-blue-500 outline-none resize-none font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Hero Subtitle</label>
                                    <input 
                                        value={settings.textContent.heroSubtitle}
                                        onChange={e => handleTextChange('heroSubtitle', e.target.value)}
                                        className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-blue-400 focus:border-blue-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Upload Box Text</label>
                                    <input 
                                        value={settings.textContent.uploadText}
                                        onChange={e => handleTextChange('uploadText', e.target.value)}
                                        className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-white focus:border-blue-500 outline-none"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Hero Description</label>
                                    <textarea 
                                        rows={2}
                                        value={settings.textContent.heroDescription}
                                        onChange={e => handleTextChange('heroDescription', e.target.value)}
                                        className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-slate-300 focus:border-blue-500 outline-none resize-none"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Footer Text</label>
                                    <input 
                                        value={settings.textContent.footerText}
                                        onChange={e => handleTextChange('footerText', e.target.value)}
                                        className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-slate-400 focus:border-blue-500 outline-none"
                                    />
                                </div>
                            </div>

                             {/* Social Links */}
                             <div className="mt-8 pt-8 border-t border-white/5">
                                <h4 className="text-xs font-bold text-white mb-4">Social Media Links</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="relative">
                                        <Facebook size={16} className="absolute left-3 top-3.5 text-blue-500"/>
                                        <input 
                                            placeholder="Facebook URL"
                                            value={settings.socialLinks.facebook}
                                            onChange={e => handleSocialChange('facebook', e.target.value)}
                                            className="w-full bg-black border border-white/10 rounded-xl pl-10 pr-3 py-3 text-sm text-white focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <div className="relative">
                                        <Instagram size={16} className="absolute left-3 top-3.5 text-pink-500"/>
                                        <input 
                                            placeholder="Instagram URL"
                                            value={settings.socialLinks.instagram}
                                            onChange={e => handleSocialChange('instagram', e.target.value)}
                                            className="w-full bg-black border border-white/10 rounded-xl pl-10 pr-3 py-3 text-sm text-white focus:border-pink-500 outline-none"
                                        />
                                    </div>
                                    <div className="relative">
                                        <Twitter size={16} className="absolute left-3 top-3.5 text-sky-500"/>
                                        <input 
                                            placeholder="Twitter/X URL"
                                            value={settings.socialLinks.twitter}
                                            onChange={e => handleSocialChange('twitter', e.target.value)}
                                            className="w-full bg-black border border-white/10 rounded-xl pl-10 pr-3 py-3 text-sm text-white focus:border-sky-500 outline-none"
                                        />
                                    </div>
                                    <div className="relative">
                                        <Send size={16} className="absolute left-3 top-3.5 text-blue-400"/>
                                        <input 
                                            placeholder="Telegram URL"
                                            value={settings.socialLinks.telegram}
                                            onChange={e => handleSocialChange('telegram', e.target.value)}
                                            className="w-full bg-black border border-white/10 rounded-xl pl-10 pr-3 py-3 text-sm text-white focus:border-blue-400 outline-none"
                                        />
                                    </div>
                                </div>
                             </div>
                         </div>

                        {/* 2. PLAN CONFIGURATION */}
                        <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl p-6 md:p-10 shadow-xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Layers size={16} /> Plan Configuration
                                </h3>
                                <button 
                                    onClick={() => setShowAddPlan(true)}
                                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-xs font-bold flex items-center gap-2 text-white"
                                >
                                    <Plus size={14}/> Add New Plan
                                </button>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                {settings.plans.map((plan, index) => (
                                    <div key={plan.id} className="bg-white/[0.02] border border-white/5 p-6 rounded-2xl relative group">
                                        <button onClick={() => deletePlan(index)} className="absolute top-4 right-4 p-2 bg-red-500/10 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Trash2 size={14}/>
                                        </button>
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-white font-bold">{plan.name}</h4>
                                            <span className="text-xs text-slate-500">{plan.duration}</span>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Display Name</label>
                                                <input 
                                                    value={plan.name}
                                                    onChange={e => handlePlanChange(index, 'name', e.target.value)}
                                                    className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-white focus:border-blue-500 outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Video Limit</label>
                                                <input 
                                                    type="number"
                                                    value={plan.limit}
                                                    onChange={e => handlePlanChange(index, 'limit', e.target.value === '' ? 0 : parseInt(e.target.value))}
                                                    className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-white focus:border-blue-500 outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Price (USD)</label>
                                                <input 
                                                    value={plan.priceUSD}
                                                    onChange={e => handlePlanChange(index, 'priceUSD', e.target.value)}
                                                    className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-green-400 focus:border-green-500 outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Price (BDT)</label>
                                                <input 
                                                    value={plan.priceBDT}
                                                    onChange={e => handlePlanChange(index, 'priceBDT', e.target.value)}
                                                    className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-orange-400 focus:border-orange-500 outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Features (Comma Separated)</label>
                                            <textarea 
                                                rows={2}
                                                value={plan.features.join(', ')}
                                                onChange={e => handlePlanChange(index, 'features', e.target.value.split(',').map(s => s.trim()))}
                                                className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-slate-300 focus:border-blue-500 outline-none resize-none"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 3. PAYMENT METHODS */}
                        <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl p-6 md:p-10 shadow-xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <CreditCard size={16} /> Payment Methods
                                </h3>
                                <button 
                                    onClick={() => setShowAddPaymentModal(true)}
                                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors"
                                >
                                    <Plus size={14}/> Add New
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                {settings.paymentMethods.map(method => (
                                    <div key={method.id} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${method.isVisible ? 'bg-white/[0.02] border-white/10' : 'bg-red-500/5 border-red-500/20 opacity-70'}`}>
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs text-white ${method.type === 'MOBILE_BANKING' ? 'bg-blue-900/30 text-blue-400' : 'bg-green-900/30 text-green-400'}`}>
                                                {method.type === 'MOBILE_BANKING' ? <Smartphone size={18}/> : <Bitcoin size={18}/>}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                    {method.name}
                                                    {!method.isVisible && <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded">HIDDEN</span>}
                                                </h4>
                                                <p className="text-xs text-slate-500 font-mono">{method.value}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button 
                                                onClick={() => handleTogglePaymentVisibility(method.id)}
                                                className={`p-2 rounded-lg transition-colors ${method.isVisible ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-white/10 text-white'}`}
                                                title={method.isVisible ? "Hide Method" : "Unhide Method"}
                                            >
                                                {method.isVisible ? <Eye size={16}/> : <EyeOff size={16}/>}
                                            </button>
                                            <button 
                                                onClick={() => setDeletePaymentConfirm(method.id)}
                                                className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors"
                                                title="Delete Method"
                                            >
                                                <Trash2 size={16}/>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        {/* SAVE BUTTON */}
                        <div className="sticky bottom-6 z-10">
                            <button 
                                id="save-btn"
                                onClick={handleSaveSettings}
                                className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-[0_10px_40px_rgba(37,99,235,0.4)] flex items-center justify-center gap-3 transition-all hover:-translate-y-1 active:translate-y-0 backdrop-blur-md"
                            >
                                <Save size={20} /> Save Changes
                            </button>
                        </div>

                         {/* Data Management (Danger Zone) */}
                         <div className="pt-6 border-t border-white/5">
                            <h3 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <AlertTriangle size={14}/> Danger Zone
                            </h3>
                            <div className="flex gap-4">
                                <button 
                                    onClick={() => setShowDataClearConfirm(true)}
                                    className="px-6 py-2 bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white rounded-lg font-bold text-xs transition-all flex items-center gap-2"
                                >
                                    <Trash2 size={14}/> Clear All Data
                                </button>
                                <button 
                                    onClick={() => setShowDataRecoverConfirm(true)}
                                    className="px-6 py-2 bg-blue-500/10 border border-blue-500/20 text-blue-500 hover:bg-blue-500 hover:text-white rounded-lg font-bold text-xs transition-all flex items-center gap-2"
                                >
                                    <RefreshCw size={14}/> Recover Data
                                </button>
                            </div>
                        </div>
                    </div>
                 </div>
             )}
             
             {/* ... Security & Modals (Preserved) ... */}
            {activeTab === 'SECURITY' && (
                 <div className="animate-fade-in-up max-w-4xl mx-auto">
                     <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl p-6 md:p-10 space-y-10 shadow-2xl">
                         <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Laptop size={16} /> Active Admin Sessions & Blocked Devices
                            </h3>
                            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                                {adminSessions.length > 0 ? (
                                    <div className="divide-y divide-white/5">
                                        {adminSessions.map((session) => (
                                            <div key={session.id} className={`p-5 flex items-center justify-between ${session.isBlocked ? 'opacity-50 grayscale' : ''}`}>
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${session.isCurrent ? 'bg-green-500/20 text-green-500' : 'bg-white/5 text-slate-400'}`}>
                                                        <Laptop size={24} />
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-bold text-sm flex items-center gap-2">
                                                            {session.deviceName}
                                                            {session.isCurrent && <span className="bg-green-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-full">CURRENT</span>}
                                                            {session.isBlocked && <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">BLOCKED</span>}
                                                        </p>
                                                        <p className="text-xs text-slate-500 mt-1">Logged in: {new Date(session.loginTime).toLocaleString()}</p>
                                                    </div>
                                                </div>
                                                {!session.isBlocked && !session.isCurrent && (
                                                    <button 
                                                        onClick={() => handleBlockSession(session.deviceId)}
                                                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-lg text-xs font-bold transition-colors"
                                                    >
                                                        Block Device
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-8 text-center text-slate-500 text-sm">No session data available.</div>
                                )}
                            </div>
                         </div>
                     </div>
                 </div>
            )}
            
            {activeTab === 'PAYMENTS' && (
                <div className="animate-fade-in-up bg-[#0A0A0A] border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left whitespace-nowrap">
                            <thead className="bg-white/[0.02] border-b border-white/5 text-[10px] uppercase text-slate-500 font-bold tracking-wider">
                                <tr>
                                    <th className="p-6">User Details</th>
                                    <th className="p-6">Plan Info</th>
                                    <th className="p-6">Amount</th>
                                    <th className="p-6">Transaction Info</th>
                                    <th className="p-6">Status</th>
                                    <th className="p-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-sm">
                                {transactions.map(t => (
                                    <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="p-6 font-bold text-white">{t.userName}</td>
                                        <td className="p-6">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold border ${t.plan === 'PRO' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-purple-500/10 text-purple-400 border-purple-500/20'}`}>
                                                {t.plan}
                                            </span>
                                        </td>
                                        <td className="p-6 text-white font-mono">${t.amount}</td>
                                        <td className="p-6">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-white font-mono">{t.trxId}</span>
                                                <span className="text-[10px] text-slate-500 uppercase">{t.method}</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                                t.status === 'APPROVED' ? 'bg-green-500/10 text-green-400' : 
                                                t.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-400' : 
                                                'bg-red-500/10 text-red-400'
                                            }`}>
                                                {t.status}
                                            </span>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex justify-end gap-2 items-center">
                                                {t.status === 'PENDING' ? (
                                                    <>
                                                        <button onClick={() => handleApproval(t.id, 'APPROVED')} className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500 hover:text-white transition-all shadow-lg shadow-green-900/20"><Check size={16}/></button>
                                                        <button onClick={() => handleApproval(t.id, 'REJECTED')} className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-900/20"><X size={16}/></button>
                                                    </>
                                                ) : (
                                                    <span className="text-[10px] text-slate-600 font-bold uppercase mr-2">Processed</span>
                                                )}
                                                <button onClick={() => setShowTransactionDeleteConfirm(t.id)} className="p-2 bg-white/5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-white/10 transition-colors" title="Delete Record">
                                                    <Trash2 size={16}/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {transactions.length === 0 && <div className="p-10 text-center text-slate-500">No transactions found.</div>}
                    </div>
                </div>
            )}

            {/* MODALS */}
            {/* Password Reset Modal */}
            {showPasswordModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#111] border border-blue-500/30 rounded-2xl p-6 max-w-sm w-full">
                        <h3 className="text-xl font-bold text-white mb-4">Reset User Password</h3>
                        <input 
                            type="text" 
                            placeholder="New Password" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white mb-4"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                        />
                        <div className="flex gap-3">
                            <button onClick={() => {setShowPasswordModal(null); setNewPassword('')}} className="flex-1 py-3 bg-white/5 rounded-xl text-slate-300">Cancel</button>
                            <button onClick={handleChangePassword} className="flex-1 py-3 bg-blue-600 rounded-xl text-white font-bold">Update</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete User Confirm */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#111] border border-red-500/30 rounded-2xl p-6 max-w-sm w-full text-center">
                        <AlertTriangle size={48} className="mx-auto text-red-500 mb-4"/>
                        <h3 className="text-xl font-bold text-white mb-2">Delete User?</h3>
                        <p className="text-slate-400 text-sm mb-6">This action cannot be undone. All user data will be lost.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-3 bg-white/5 rounded-xl text-slate-300">Cancel</button>
                            <button onClick={handleDeleteUser} className="flex-1 py-3 bg-red-600 rounded-xl text-white font-bold">Confirm Delete</button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Clear Data Confirm */}
            {showDataClearConfirm && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#111] border border-red-500/30 rounded-2xl p-6 max-w-sm w-full text-center">
                        <AlertTriangle size={48} className="mx-auto text-red-500 mb-4"/>
                        <h3 className="text-xl font-bold text-white mb-2">CLEAR ALL DATA?</h3>
                        <p className="text-slate-400 text-sm mb-6">This will delete ALL users, transactions, and history. The data will be backed up before deletion.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDataClearConfirm(false)} className="flex-1 py-3 bg-white/5 rounded-xl text-slate-300">Cancel</button>
                            <button onClick={handleClearData} className="flex-1 py-3 bg-red-600 rounded-xl text-white font-bold">Confirm Clear</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Recover Data Confirm */}
            {showDataRecoverConfirm && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#111] border border-blue-500/30 rounded-2xl p-6 max-w-sm w-full text-center">
                        <RefreshCw size={48} className="mx-auto text-blue-500 mb-4"/>
                        <h3 className="text-xl font-bold text-white mb-2">RECOVER DATA?</h3>
                        <p className="text-slate-400 text-sm mb-6">This will restore the last backup, overwriting current data.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDataRecoverConfirm(false)} className="flex-1 py-3 bg-white/5 rounded-xl text-slate-300">Cancel</button>
                            <button onClick={handleRecoverData} className="flex-1 py-3 bg-blue-600 rounded-xl text-white font-bold">Recover</button>
                        </div>
                    </div>
                </div>
            )}
             {/* Delete Transaction Confirm */}
             {showTransactionDeleteConfirm && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#111] border border-red-500/30 rounded-2xl p-6 max-w-sm w-full text-center">
                        <h3 className="text-xl font-bold text-white mb-2">Delete Payment Record?</h3>
                        <p className="text-slate-400 text-sm mb-6">This cannot be undone.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowTransactionDeleteConfirm(null)} className="flex-1 py-3 bg-white/5 rounded-xl text-slate-300">Cancel</button>
                            <button onClick={confirmDeleteTransaction} className="flex-1 py-3 bg-red-600 rounded-xl text-white font-bold">Confirm</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Plan Modal */}
            {showAddPlan && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#111] border border-blue-500/30 rounded-2xl p-6 max-w-md w-full">
                        <h3 className="text-xl font-bold text-white mb-4">Create New Plan</h3>
                        <div className="space-y-3">
                            <input 
                                placeholder="Plan Name (e.g. Gold)" 
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white"
                                value={newPlan.name || ''}
                                onChange={e => setNewPlan({...newPlan, name: e.target.value})}
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <input 
                                    placeholder="Price USD" 
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white"
                                    value={newPlan.priceUSD || ''}
                                    onChange={e => setNewPlan({...newPlan, priceUSD: e.target.value})}
                                />
                                <input 
                                    placeholder="Price BDT" 
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white"
                                    value={newPlan.priceBDT || ''}
                                    onChange={e => setNewPlan({...newPlan, priceBDT: e.target.value})}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <input 
                                    type="number"
                                    placeholder="Daily Limit" 
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white"
                                    value={newPlan.limit || ''}
                                    onChange={e => setNewPlan({...newPlan, limit: parseInt(e.target.value)})}
                                />
                                <select 
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white"
                                    value={newPlan.duration || 'Monthly'}
                                    onChange={e => setNewPlan({...newPlan, duration: e.target.value})}
                                >
                                    <option value="Daily">Daily</option>
                                    <option value="Weekly">Weekly</option>
                                    <option value="Monthly">Monthly</option>
                                    <option value="Yearly">Yearly</option>
                                    <option value="Lifetime">Lifetime</option>
                                </select>
                            </div>
                            <textarea 
                                placeholder="Features (comma separated)"
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white"
                                onChange={e => setNewPlan({...newPlan, features: e.target.value.split(',')})}
                            />
                            <button onClick={handleAddNewPlan} className="w-full py-3 bg-blue-600 rounded-xl font-bold text-white mt-2">Create Plan</button>
                            <button onClick={() => setShowAddPlan(false)} className="w-full py-3 bg-white/5 rounded-xl font-bold text-slate-400">Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Payment Modal */}
            {showAddPaymentModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#111] border border-blue-500/30 rounded-2xl p-6 max-w-sm w-full">
                        <div className="flex justify-between items-center mb-6">
                             <h3 className="text-xl font-bold text-white">Add Payment Method</h3>
                             <button onClick={() => setShowAddPaymentModal(false)}><X size={20} className="text-slate-500"/></button>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-1 block">Method Type</label>
                                <div className="flex bg-white/5 rounded-xl p-1">
                                    <button 
                                        onClick={() => setNewPaymentType('MOBILE_BANKING')}
                                        className={`flex-1 py-2 rounded-lg text-xs font-bold ${newPaymentType === 'MOBILE_BANKING' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                                    >Mobile Banking</button>
                                    <button 
                                        onClick={() => setNewPaymentType('CRYPTO')}
                                        className={`flex-1 py-2 rounded-lg text-xs font-bold ${newPaymentType === 'CRYPTO' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                                    >Crypto</button>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-1 block">Method Name</label>
                                <input 
                                    type="text" 
                                    value={newPaymentName}
                                    onChange={(e) => setNewPaymentName(e.target.value)}
                                    className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white focus:border-blue-500 outline-none text-sm"
                                    placeholder={newPaymentType === 'MOBILE_BANKING' ? 'e.g. Bkash, Nagad' : 'e.g. USDT, BTC'}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-1 block">
                                    {newPaymentType === 'MOBILE_BANKING' ? 'Account Number' : 'Wallet Address'}
                                </label>
                                <input 
                                    type="text" 
                                    value={newPaymentValue}
                                    onChange={(e) => setNewPaymentValue(e.target.value)}
                                    className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white focus:border-blue-500 outline-none text-sm font-mono"
                                    placeholder="Enter identifier..."
                                />
                            </div>
                            <button onClick={handleAddPaymentMethod} className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-bold text-sm mt-2">
                                Add Method
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Payment Modal (Method) */}
            {deletePaymentConfirm && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#111] border border-red-500/30 rounded-2xl p-6 max-w-sm w-full text-center">
                        <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                            <Trash2 size={24}/>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Delete Payment Method?</h3>
                        <p className="text-slate-400 text-sm mb-6">Users will no longer see this option during checkout.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeletePaymentConfirm(null)} className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 font-bold text-sm">Cancel</button>
                            <button onClick={handleDeletePaymentMethod} className="flex-1 py-3 bg-red-600 hover:bg-red-500 rounded-xl text-white font-bold text-sm">Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
