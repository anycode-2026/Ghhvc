
import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Loader2, Maximize, Music, FileAudio, AlertCircle, RefreshCw } from 'lucide-react';

interface ResultPlayerProps {
  videoUrl: string;
  audioUrl: string;
  onDownloadComplete: () => void;
}

export const ResultPlayer: React.FC<ResultPlayerProps> = ({ videoUrl, audioUrl, onDownloadComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (audioRef.current && videoRef.current) {
        setIsPlaying(false);
        setIsReady(false);
        
        // Load Audio
        audioRef.current.src = audioUrl;
        audioRef.current.load();
        
        // Load Video
        videoRef.current.currentTime = 0;
        videoRef.current.muted = true; // HARD MUTE

        const handleCanPlay = () => setIsReady(true);
        audioRef.current.addEventListener('canplaythrough', handleCanPlay);
        
        return () => {
            audioRef.current?.removeEventListener('canplaythrough', handleCanPlay);
        }
    }
  }, [videoUrl, audioUrl]);

  const togglePlay = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const video = videoRef.current;
    const audio = audioRef.current;

    if (!video || !audio) return;

    if (isPlaying) {
        audio.pause();
        video.pause();
        setIsPlaying(false);
    } else {
        try {
            await audio.play();
            video.currentTime = audio.currentTime; // Sync start
            await video.play();
            setIsPlaying(true);
            setShowControls(false);
        } catch (err) {
            console.error("Play error:", err);
        }
    }
  };

  // Simple Sync: Video follows Audio
  useEffect(() => {
    let frameId: number;

    const syncLoop = () => {
        const video = videoRef.current;
        const audio = audioRef.current;
        
        if (video && audio && !audio.paused) {
            // If video drifts more than 0.2s, snap it
            if (Math.abs(video.currentTime - audio.currentTime) > 0.2) {
                video.currentTime = audio.currentTime;
            }
            
            // If video stopped but audio running, play video
            if (video.paused) video.play().catch(() => {});

            // Progress
            const p = (audio.currentTime / audio.duration) * 100;
            setProgress(isNaN(p) ? 0 : p);
        }
        frameId = requestAnimationFrame(syncLoop);
    };

    if (isPlaying) {
        frameId = requestAnimationFrame(syncLoop);
    }

    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

  useEffect(() => {
      const audio = audioRef.current;
      const handleEnded = () => {
          setIsPlaying(false);
          setShowControls(true);
          if (videoRef.current) {
              videoRef.current.pause();
              videoRef.current.currentTime = 0;
          }
          if (audioRef.current) {
              audioRef.current.currentTime = 0;
          }
      };
      audio?.addEventListener('ended', handleEnded);
      return () => audio?.removeEventListener('ended', handleEnded);
  }, []);

  const toggleFullscreen = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!document.fullscreenElement) {
          containerRef.current?.requestFullscreen();
      } else {
          document.exitFullscreen();
      }
  };

  const toggleMute = (e: React.MouseEvent) => {
     e.stopPropagation();
     if (audioRef.current) {
        audioRef.current.muted = !audioRef.current.muted;
        setIsMuted(audioRef.current.muted);
     }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseFloat(e.target.value);
      if (audioRef.current && videoRef.current) {
          const time = (val / 100) * audioRef.current.duration;
          if (isFinite(time)) {
              audioRef.current.currentTime = time;
              videoRef.current.currentTime = time;
              setProgress(val);
          }
      }
  };

  const formatTime = (seconds: number) => {
      if (!Number.isFinite(seconds) || isNaN(seconds)) return "00:00";
      try {
          const date = new Date(0);
          date.setSeconds(seconds);
          return date.toISOString().substr(14, 5);
      } catch (e) {
          return "00:00";
      }
  };

  const downloadAudio = () => {
      if (isDownloading) return;
      setIsDownloading(true);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = audioUrl; 
      a.download = `DubMaster_Audio_${Date.now()}.wav`; 
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
          document.body.removeChild(a);
          setIsDownloading(false);
          onDownloadComplete();
      }, 1000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
        <div 
            ref={containerRef}
            onClick={() => setShowControls(!showControls)}
            className="group relative w-full aspect-video bg-black rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-slate-800 select-none cursor-pointer"
        >
            <video 
                ref={videoRef} 
                src={videoUrl} 
                className="w-full h-full object-contain pointer-events-none" 
                playsInline 
                muted
            />
            <audio ref={audioRef} preload="auto" playsInline />

            <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40 transition-opacity duration-300 flex flex-col justify-between ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0'}`}>
                <div className="p-6" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                         <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse">PREVIEW MODE</span>
                    </div>
                </div>

                {!isPlaying && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20" onClick={(e) => togglePlay(e)}>
                        <div className="w-24 h-24 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:scale-110 transition-transform cursor-pointer group/btn">
                            {isReady ? (
                                <Play size={40} fill="currentColor" className="ml-2 group-hover/btn:text-blue-400 transition-colors" />
                            ) : (
                                <Loader2 size={32} className="animate-spin text-blue-400" />
                            )}
                        </div>
                        <p className="text-center text-xs font-bold text-white/80 mt-4 tracking-widest uppercase">
                            {isReady ? "Click to Play" : "Loading Audio..."}
                        </p>
                    </div>
                )}

                <div className="p-6 space-y-4" onClick={e => e.stopPropagation()}>
                    <div className="relative group/bar h-2 flex items-center cursor-pointer">
                        <input 
                            type="range" min="0" max="100" value={progress} onChange={handleSeek}
                            className="absolute z-10 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 transition-all relative" style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button onClick={(e) => togglePlay(e)} className="text-white hover:text-blue-400">
                                {isPlaying ? <Pause size={24} fill="currentColor"/> : <Play size={24} fill="currentColor"/>}
                            </button>
                            <button onClick={toggleMute} className="text-slate-300 hover:text-white">
                                {isMuted ? <VolumeX size={20} className="text-red-400"/> : <Volume2 size={20} />}
                            </button>
                            <span className="text-xs text-slate-400 font-mono">
                                {formatTime(audioRef.current?.currentTime || 0)} / {formatTime(audioRef.current?.duration || 0)}
                            </span>
                        </div>
                        <button onClick={toggleFullscreen} className="text-white hover:text-blue-400">
                            <Maximize size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div className="w-full">
            <button
                onClick={downloadAudio}
                disabled={isDownloading}
                className="group relative w-full h-24 bg-gradient-to-r from-[#0f172a] to-[#1e293b] hover:from-blue-900 hover:to-indigo-900 rounded-3xl border border-white/5 flex items-center justify-between px-8 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-2xl overflow-hidden"
            >
                <div className="flex items-center gap-6 z-10">
                    <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-green-500/30 group-hover:rotate-6 transition-transform">
                        {isDownloading ? <Loader2 className="animate-spin" size={28}/> : <FileAudio size={28}/>}
                    </div>
                    <div className="text-left">
                        <h4 className="text-xl font-black text-white italic tracking-tight group-hover:text-green-200 transition-colors">
                            {isDownloading ? 'DOWNLOADING...' : 'DOWNLOAD DUBBED AUDIO'}
                        </h4>
                        <p className="text-slate-400 text-xs font-medium">Synced WAV (44.1kHz)</p>
                    </div>
                </div>
            </button>
        </div>
    </div>
  );
};
