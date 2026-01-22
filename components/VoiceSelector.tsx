
import React, { useState, useRef } from 'react';
import { VOICES, Voice } from '../types';
import { Check, Play, Pause, User, Mic, Loader2 } from 'lucide-react';
import { generateVoicePreview } from '../services/geminiService';

interface VoiceSelectorProps {
  selectedVoice: Voice;
  onSelect: (voice: Voice) => void;
  disabled: boolean;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({ selectedVoice, onSelect, disabled }) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayPreview = async (e: React.MouseEvent, voice: Voice) => {
    e.stopPropagation();
    if (disabled || loadingId) return;

    // Stop current
    if (playingId === voice.id) {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
        setPlayingId(null);
        return;
    }

    // Stop any other
    if (audioRef.current) {
        audioRef.current.pause();
    }

    try {
        setLoadingId(voice.id);
        setPlayingId(null);

        // Fetch Real-time generated preview from Gemini
        const audioUrl = await generateVoicePreview(voice);
        
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        
        audio.onended = () => {
            setPlayingId(null);
            URL.revokeObjectURL(audioUrl); // Cleanup
        };
        
        audio.onerror = () => {
            setPlayingId(null);
            setLoadingId(null);
            alert("Could not play voice preview.");
        };

        await audio.play();
        setLoadingId(null);
        setPlayingId(voice.id);

    } catch (error) {
        console.error("Preview error", error);
        setLoadingId(null);
        setPlayingId(null);
    }
  };

  const categories = {
      MALE: VOICES.filter(v => v.gender === 'MALE'),
      FEMALE: VOICES.filter(v => v.gender === 'FEMALE')
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-end mb-4">
          <label className="text-sm font-medium text-slate-400 block">Select Voice Character</label>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-green-400 font-bold flex items-center gap-1 bg-green-900/20 px-2 py-0.5 rounded border border-green-500/30">
                <Mic size={10} /> REAL GEMINI VOICE
            </span>
          </div>
      </div>
      
      <div className="space-y-6">
        {Object.entries(categories).map(([category, voices]) => (
            <div key={category}>
                <h4 className="text-[10px] font-black text-slate-600 mb-3 flex items-center gap-2 tracking-widest uppercase border-b border-white/5 pb-2">
                    {category === 'MALE' && <User size={10} className="text-blue-500"/>}
                    {category === 'FEMALE' && <User size={10} className="text-pink-500"/>}
                    {category} Narrators
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {voices.map((voice) => (
                    <div
                        key={voice.id}
                        onClick={() => !disabled && onSelect(voice)}
                        className={`
                        relative flex flex-col p-4 rounded-2xl border cursor-pointer transition-all duration-300 group overflow-hidden
                        ${selectedVoice.id === voice.id
                            ? 'bg-gradient-to-br from-blue-900/40 to-black border-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.2)]'
                            : 'bg-[#0A0A0A] border-white/5 hover:border-white/20 hover:bg-white/5'}
                        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                        `}
                    >
                        {/* Selection Glow */}
                        {selectedVoice.id === voice.id && (
                             <div className="absolute inset-0 bg-blue-500/5 animate-pulse"></div>
                        )}

                        <div className="flex items-center justify-between w-full mb-3 relative z-10">
                            <span className={`text-base font-bold ${selectedVoice.id === voice.id ? 'text-white' : 'text-slate-300'}`}>
                                {voice.name}
                            </span>
                             <button
                                onClick={(e) => handlePlayPreview(e, voice)}
                                disabled={loadingId !== null && loadingId !== voice.id}
                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-lg ${
                                    playingId === voice.id 
                                    ? 'bg-blue-500 text-white scale-110' 
                                    : loadingId === voice.id 
                                        ? 'bg-slate-700 text-slate-400'
                                        : 'bg-white/10 text-slate-400 hover:bg-white hover:text-black'
                                }`}
                                title="Real Voice Preview"
                            >
                                {loadingId === voice.id ? (
                                    <Loader2 size={12} className="animate-spin" />
                                ) : playingId === voice.id ? (
                                    <Pause size={12} fill="currentColor"/> 
                                ) : (
                                    <Play size={12} fill="currentColor"/>
                                )}
                            </button>
                        </div>
                        
                        <p className="text-[11px] text-slate-500 font-medium leading-tight relative z-10">{voice.description}</p>
                        
                        {selectedVoice.id === voice.id && (
                            <div className="absolute -top-1 -right-1 bg-blue-500 rounded-bl-lg rounded-tr-lg p-1.5 shadow-lg z-20">
                                <Check className="w-3 h-3 text-white" />
                            </div>
                        )}
                    </div>
                    ))}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};
