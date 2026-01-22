
import React, { useRef } from 'react';
import { Upload, Video, Zap } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  disabled: boolean;
  customText?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, selectedFile, disabled, customText }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        onFileSelect(file);
      } else {
        alert("Please upload a video file.");
      }
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        accept="video/*"
        ref={fileInputRef}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
          }
        }}
        className="hidden"
        disabled={disabled}
      />

      <div
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`
          relative overflow-hidden group cursor-pointer
          border border-dashed rounded-3xl p-10 text-center transition-all duration-500
          ${selectedFile 
            ? 'border-blue-500 bg-blue-900/10 shadow-[0_0_30px_rgba(59,130,246,0.15)]' 
            : 'border-slate-800 bg-black hover:border-blue-500/50 hover:bg-slate-900/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)]'}
          ${disabled ? 'opacity-50 cursor-not-allowed grayscale' : ''}
        `}
      >
        {/* Animated background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)] pointer-events-none"></div>

        {selectedFile ? (
          <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center animate-pulse-glow">
              <Video className="w-10 h-10 text-blue-400" />
            </div>
            <div>
              <p className="text-white text-lg font-bold tracking-tight truncate max-w-[250px]">{selectedFile.name}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className="px-2 py-0.5 rounded text-xs font-mono bg-blue-500/20 text-blue-300 border border-blue-500/20">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-mono bg-purple-500/20 text-purple-300 border border-purple-500/20">
                  READY
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex flex-col items-center gap-5">
             <div className="w-20 h-20 rounded-full bg-slate-900/50 border border-slate-700 flex items-center justify-center group-hover:scale-110 group-hover:border-blue-500/50 transition-all duration-300">
              <Upload className="w-9 h-9 text-slate-400 group-hover:text-blue-400 transition-colors" />
            </div>
            <div>
              <p className="text-xl font-bold text-white mb-2">{customText || "Upload Source Video"}</p>
              <p className="text-sm text-slate-400 max-w-[280px] mx-auto leading-relaxed">
                Drag & drop or click. Max size <span className="text-blue-400 font-bold">2000 MB</span>.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 mt-6 px-4 py-3 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-xl border border-blue-800/30 backdrop-blur-sm">
        <div className="p-1.5 bg-blue-500/20 rounded-lg">
           <Zap className="w-4 h-4 text-blue-400" />
        </div>
        <p className="text-xs text-blue-100/80 font-medium">
          <span className="text-blue-400 font-bold">Ultra-Fast Engine:</span> 2-3 min processing for most videos.
        </p>
      </div>
    </div>
  );
};
