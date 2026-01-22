
import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FileUploader } from './components/FileUploader';
import { LanguageSelector } from './components/LanguageSelector';
import { VoiceSelector } from './components/VoiceSelector';
import { ResultPlayer } from './components/ResultPlayer';
import { PremiumModal } from './components/PremiumModal';
import { PaymentModal } from './components/PaymentModal';
import { AuthModal } from './components/AuthModal';
import { AdminDashboard } from './components/AdminDashboard';
import { UserProfile } from './components/UserProfile';
import { ChatWidget } from './components/ChatWidget';
import { LANGUAGES, Language, AppState, UserUsage, PlanType, UserProfile as UserType, GlobalSettings, VOICES, Voice } from './types';
import { generateDubbing } from './services/geminiService';
import { getCurrentUser, logoutUser, addVideoHistory, getSettings, isDeviceBlocked } from './services/storageService';
import { Loader2, Zap, CheckCircle2, AlertTriangle, ArrowRight, Lock, Bell, X, ShieldAlert, Timer } from 'lucide-react';

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<UserType | 'ADMIN' | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingGeneration, setPendingGeneration] = useState(false);

  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedLang, setSelectedLang] = useState<Language>(LANGUAGES[0]); 
  const [selectedVoice, setSelectedVoice] = useState<Voice>(VOICES[0]);

  const [progressMsg, setProgressMsg] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [result, setResult] = useState<{ videoUrl: string, audioUrl: string } | null>(null);
  
  // Timer State
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerIntervalRef = useRef<number | null>(null);

  // Modals & Limits
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState<PlanType | null>(null);
  const [userUsage, setUserUsage] = useState<UserUsage>({ date: '', count: 0, plan: 'FREE' });

  // Other UI States
  const [showNews, setShowNews] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [settings, setSettings] = useState<GlobalSettings>(getSettings());
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    // Check if device is blocked immediately
    if (isDeviceBlocked()) {
        setIsBlocked(true);
        return;
    }

    // Check auth on load
    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
      if (user !== 'ADMIN') {
        loadUsage(user.id, user.plan);
      }
    }
    // Load initial settings
    setSettings(getSettings());
  }, []);

  // Effect to trigger generation after login if pending
  useEffect(() => {
    if (currentUser && currentUser !== 'ADMIN' && pendingGeneration && selectedFile) {
        setPendingGeneration(false);
        processGeneration(currentUser);
    }
  }, [currentUser, pendingGeneration, selectedFile]);

  // Timer Logic
  useEffect(() => {
    if (appState === AppState.PROCESSING) {
        setElapsedSeconds(0);
        timerIntervalRef.current = window.setInterval(() => {
            setElapsedSeconds(prev => prev + 1);
        }, 1000);
    } else {
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => { if (timerIntervalRef.current) clearInterval(timerIntervalRef.current); };
  }, [appState]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const loadUsage = (userId: string, plan: PlanType) => {
    const today = new Date().toISOString().split('T')[0];
    const key = `web2_usage_${userId}`;
    const stored = localStorage.getItem(key);
    
    if (stored) {
      const parsed: UserUsage = JSON.parse(stored);
      if (parsed.date !== today) {
        const newUsage = { date: today, count: 0, plan: plan };
        setUserUsage(newUsage);
        localStorage.setItem(key, JSON.stringify(newUsage));
      } else {
        setUserUsage({...parsed, plan}); // Ensure plan is synced
      }
    } else {
      const newUsage: UserUsage = { date: today, count: 0, plan: plan };
      setUserUsage(newUsage);
      localStorage.setItem(key, JSON.stringify(newUsage));
    }
  };

  const incrementUsage = () => {
    if (typeof currentUser === 'string' || !currentUser) return;
    const newCount = userUsage.count + 1;
    const newUsage = { ...userUsage, count: newCount };
    setUserUsage(newUsage);
    localStorage.setItem(`web2_usage_${currentUser.id}`, JSON.stringify(newUsage));
  };

  const handleAuthSuccess = (user: UserType | 'ADMIN') => {
    setCurrentUser(user);
    setShowAuthModal(false);
    // Refresh settings to ensure user sees latest plans/limits immediately upon login
    setSettings(getSettings());
    if (user !== 'ADMIN') {
      loadUsage(user.id, user.plan);
    }
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setAppState(AppState.IDLE);
    setResult(null);
  };

  const handlePlanSelection = (plan: PlanType) => {
    setSelectedPlanForPayment(plan);
    setShowPremiumModal(false);
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = (plan: PlanType, trxId: string) => {
    setShowPaymentModal(false);
  };

  const handleFileSelect = (file: File) => {
    const MAX_SIZE = 2000 * 1024 * 1024; // 2000 MB Limit
    if (file.size > MAX_SIZE) {
      alert("File is too large. Max limit is 2000MB (2GB).");
      return;
    }
    setSelectedFile(file);
    const videoUrl = URL.createObjectURL(file);
    setResult(prev => prev ? { ...prev, videoUrl } : { videoUrl, audioUrl: '' });
    setErrorMessage("");
    setAppState(AppState.IDLE);
  };

  const handleGenerateClick = () => {
    if (!selectedFile) return;

    if (!currentUser) {
        setPendingGeneration(true);
        setShowAuthModal(true);
        return;
    }
    
    if (currentUser === 'ADMIN') {
        alert("Admins cannot generate videos. Please login as user.");
        return;
    }

    processGeneration(currentUser);
  };

  const processGeneration = async (user: UserType) => {
    if (!selectedFile) return;

    // Fetch Fresh Settings
    const freshSettings = getSettings();
    const currentPlan = freshSettings.plans.find(p => p.id === user.plan) || freshSettings.plans[0];
    const limit = currentPlan.limit;

    if (userUsage.count >= limit) {
      setShowPremiumModal(true);
      return;
    }

    setAppState(AppState.PROCESSING);
    setErrorMessage("");
    
    try {
      const audioBlob = await generateDubbing(
        selectedFile,
        selectedLang.name,
        selectedVoice,
        (msg) => setProgressMsg(msg)
      );

      const audioUrl = URL.createObjectURL(audioBlob);
      const videoUrl = result?.videoUrl || URL.createObjectURL(selectedFile);

      setResult({ videoUrl, audioUrl });
      incrementUsage();
      
      // Save History
      addVideoHistory(user.id, {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        fileName: selectedFile.name,
        language: selectedLang.name
      });

      setAppState(AppState.COMPLETED);

    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "Processing failed.");
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setSelectedFile(null);
    setResult(null);
    setProgressMsg("");
    setErrorMessage("");
  };

  // --- RENDER CONDITIONALS ---

  // Check for Banned User OR Blocked Device - Lock App
  // Fix: Use typeof to avoid TS overlap error between UserProfile object and 'ADMIN' string
  const isBannedUser = typeof currentUser === 'object' && currentUser !== null && currentUser.isBanned;

  if (isBlocked || isBannedUser) {
      return (
          <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 text-center animate-fade-in-up">
              <div className="w-24 h-24 bg-red-600/10 rounded-full flex items-center justify-center mb-6">
                  <ShieldAlert size={48} className="text-red-600"/>
              </div>
              <h1 className="text-4xl font-black text-red-500 mb-4">ACCESS DENIED</h1>
              <p className="text-slate-400 text-lg max-w-md mx-auto mb-8">
                  Your device or account has been blocked from accessing this platform due to violation of our terms of service.
              </p>
              {!isBlocked && (
                  <button 
                    onClick={handleLogout}
                    className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-full font-bold text-white transition-all"
                  >
                      Sign Out
                  </button>
              )}
          </div>
      )
  }

  if (currentUser === 'ADMIN') {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen text-white flex flex-col font-sans relative">
      <Header 
        currentUser={currentUser}
        onLoginClick={() => setShowAuthModal(true)}
        onLogoutClick={handleLogout}
        onOpenPlans={() => setShowPremiumModal(true)} 
        onOpenSettings={() => {}} 
        onOpenProfile={() => setShowProfile(true)}
        onAuthSuccess={handleAuthSuccess}
      />
      
      {currentUser && currentUser !== 'ADMIN' && <ChatWidget currentUser={currentUser} />}

      {showAuthModal && (
        <AuthModal 
          onLoginSuccess={handleAuthSuccess} 
          onClose={() => { setShowAuthModal(false); setPendingGeneration(false); }}
        />
      )}

      <PremiumModal 
        isOpen={showPremiumModal} 
        onClose={() => setShowPremiumModal(false)} 
        onSelectPlan={handlePlanSelection} 
      />

      <PaymentModal 
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        selectedPlan={selectedPlanForPayment}
        onConfirmPayment={handleConfirmPayment}
      />

      {showProfile && currentUser && currentUser !== 'ADMIN' && (
        <UserProfile 
          user={currentUser} 
          onClose={() => setShowProfile(false)}
          onUpdate={(u) => setCurrentUser(u)}
        />
      )}

       {showNews && (
         <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-0 max-w-md w-full overflow-hidden relative">
               <div className="bg-blue-900/20 p-6 border-b border-white/10">
                  <button onClick={() => setShowNews(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X size={20}/></button>
                  <h3 className="text-xl font-black flex items-center gap-2"><Bell className="text-blue-400"/> Latest Updates</h3>
               </div>
               <div className="p-6 space-y-4">
                  <div className="border-l-2 border-blue-500 pl-4">
                     <div className="text-xs text-blue-400 font-bold mb-1">ANNOUNCEMENT</div>
                     <p className="text-sm text-slate-300">{settings.newsContent}</p>
                  </div>
               </div>
            </div>
         </div>
      )}

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 lg:p-8">
        
        {appState === AppState.IDLE && (
          <div className="mb-12 animate-fade-in-up">
            <div className="bg-slate-900/60 backdrop-blur-xl border border-blue-500/30 rounded-3xl p-8 md:p-12 text-center shadow-[0_0_40px_rgba(59,130,246,0.1)] relative overflow-hidden group">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
              
              <h2 className="text-4xl md:text-6xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-br from-white via-blue-100 to-blue-400 drop-shadow-[0_0_10px_rgba(59,130,246,0.3)] tracking-tight whitespace-pre-line">
                {settings.textContent?.heroTitle || "Transform Video.\nBreak Barriers."}
              </h2>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-900/30 border border-blue-500/30 text-blue-300 text-sm font-medium mb-4">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                {settings.textContent?.heroSubtitle || "WEB 2.0 AI Engine • 4K UPSCALE"}
              </div>
              <p className="text-slate-300/80 text-lg max-w-xl mx-auto leading-relaxed">
                {settings.textContent?.heroDescription || "Professional AI voice cloning and dubbing. Now with Automatic 4K Upscaling."}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-8 space-y-6">
            
            {appState !== AppState.COMPLETED && (
              <section className="animate-fade-in-up">
                <FileUploader 
                  selectedFile={selectedFile} 
                  onFileSelect={handleFileSelect}
                  disabled={appState === AppState.PROCESSING} 
                  customText={settings.textContent?.uploadText}
                />
              </section>
            )}

            {selectedFile && appState !== AppState.COMPLETED && (
              <>
                  <section className="animate-fade-in-up transition-all duration-500 delay-75">
                    <div className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-3xl p-6">
                      <LanguageSelector 
                        selectedLang={selectedLang} 
                        onSelect={setSelectedLang}
                        disabled={appState === AppState.PROCESSING}
                      />
                    </div>
                  </section>

                   <section className="animate-fade-in-up transition-all duration-500 delay-100">
                    <div className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-3xl p-6">
                      <VoiceSelector 
                        selectedVoice={selectedVoice} 
                        onSelect={setSelectedVoice}
                        disabled={appState === AppState.PROCESSING}
                      />
                    </div>
                  </section>
              </>
            )}

            {appState === AppState.PROCESSING && (
              <div className="animate-fade-in-up">
                 <div className="relative overflow-hidden bg-slate-900/80 backdrop-blur-xl border border-blue-500/50 rounded-3xl p-10 md:p-16 text-center shadow-[0_0_60px_rgba(37,99,235,0.15)] group">
                    
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_50%)] animate-pulse"></div>
                    
                    <div className="relative z-10 flex flex-col items-center">
                       <div className="relative w-24 h-24 mb-6">
                          <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
                          <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                          <div className="absolute inset-0 flex items-center justify-center text-blue-300 font-mono font-bold text-lg">
                             {formatTime(elapsedSeconds)}
                          </div>
                       </div>
                       
                       <div className="space-y-3 max-w-md mx-auto">
                          <h3 className="text-2xl font-black text-white tracking-tight">AI Processing Active</h3>
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                             <div className="h-full bg-blue-500 animate-[width_2s_ease-in-out_infinite] w-1/2"></div>
                          </div>
                          <p className="text-blue-300/80 font-mono text-sm mt-4 animate-pulse">{progressMsg}</p>
                          <p className="text-slate-500 text-xs">Estimated time: 2-3 Minutes</p>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {appState === AppState.COMPLETED && result && (
              <div className="space-y-6 animate-fade-in-up">
                <div className="flex items-center gap-3 text-green-400 bg-green-950/30 p-4 rounded-xl border border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.1)]">
                  <CheckCircle2 className="w-6 h-6" />
                  <span className="font-bold text-lg">Translation & Dubbing Complete</span>
                </div>
                
                <ResultPlayer 
                  videoUrl={result.videoUrl} 
                  audioUrl={result.audioUrl} 
                  onDownloadComplete={resetApp}
                />
              </div>
            )}

            {appState === AppState.ERROR && (
               <div className="animate-fade-in-up">
                 <div className="bg-red-950/30 border border-red-500/50 p-6 rounded-2xl mb-6 flex gap-4 items-start shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                    <AlertTriangle className="w-6 h-6 text-red-400 shrink-0 mt-1" />
                    <div>
                      <p className="text-red-300 font-bold text-lg mb-1">Processing Failed</p>
                      <p className="text-red-400/80">{errorMessage}</p>
                    </div>
                 </div>
                 <button
                 onClick={resetApp}
                 className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all"
               >
                 Try Again
               </button>
             </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
             {selectedFile && appState === AppState.IDLE && (
              <button
                onClick={handleGenerateClick}
                className="w-full py-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-2xl font-black text-xl shadow-[0_0_25px_rgba(37,99,235,0.4)] flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] animate-pulse-glow"
              >
                <Zap className="w-6 h-6 fill-current" />
                <span>TRANSLATE NOW</span>
              </button>
            )}

            {appState === AppState.COMPLETED && (
               <button
                  onClick={resetApp}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <ArrowRight className="w-5 h-5" />
                  Process New Video
                </button>
            )}
            
            {/* Fix: Use typeof check to avoid TS error comparing UserProfile | string with string */}
            {typeof currentUser === 'object' && currentUser && (
              <div className="bg-gradient-to-br from-slate-900 to-black border border-white/10 rounded-2xl p-5 shadow-lg">
                <div className="flex justify-between items-center mb-3">
                    <h4 className="text-white font-bold text-sm uppercase tracking-wide">Daily Usage</h4>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${currentUser.plan === 'FREE' ? 'bg-slate-700 text-slate-300' : 'bg-blue-600 text-white'}`}>
                      {settings.plans.find(p => p.id === currentUser.plan)?.name || currentUser.plan}
                    </span>
                </div>
                
                {(() => {
                    const currentPlan = settings.plans.find(p => p.id === currentUser.plan) || settings.plans[0];
                    const limit = currentPlan.limit;
                    const percent = limit > 0 ? Math.min(100, (userUsage.count / limit) * 100) : 100;
                    
                    return (
                        <>
                            <div className="w-full bg-slate-800 rounded-full h-2 mb-2">
                                <div 
                                className={`h-2 rounded-full ${userUsage.count >= limit ? 'bg-red-500' : 'bg-blue-500'}`} 
                                style={{ width: `${percent}%` }}
                                ></div>
                            </div>
                            
                            <p className="text-right text-xs text-slate-400 mb-4">
                                {userUsage.count} / {limit} Videos
                            </p>

                             {currentUser.plan === 'FREE' && (
                                <button 
                                    onClick={() => setShowPremiumModal(true)}
                                    className="w-full py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                                >
                                    <Lock className="w-3 h-3" /> Remove Limits
                                </button>
                            )}
                        </>
                    )
                })()}
              </div>
            )}
            
            <div className="bg-white/5 border border-white/5 rounded-2xl p-5 backdrop-blur-sm">
               <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Specs</h4>
               <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex justify-between">
                    <span>Model</span>
                    <span className="text-blue-400 font-mono">Gemini 3 Flash</span>
                  </li>
                   <li className="flex justify-between">
                    <span>Engine</span>
                    <span className="text-yellow-400 font-mono">4K Canvas Core</span>
                  </li>
               </ul>
            </div>
          </div>
        </div>
      </main>
      
      <Footer onOpenNews={() => setShowNews(true)} settings={settings} />
    </div>
  );
};

export default App;
