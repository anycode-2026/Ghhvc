import React from 'react';
import { LANGUAGES, Language } from '../types';
import { Check } from 'lucide-react';

interface LanguageSelectorProps {
  selectedLang: Language;
  onSelect: (lang: Language) => void;
  disabled: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLang, onSelect, disabled }) => {
  return (
    <div className="w-full">
      <label className="text-sm font-medium text-slate-400 mb-3 block">Translate To</label>
      <div className="grid grid-cols-2 gap-3">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => onSelect(lang)}
            disabled={disabled}
            className={`
              relative flex items-center gap-3 p-3 rounded-xl border transition-all duration-200
              ${selectedLang.code === lang.code
                ? 'bg-blue-600 border-blue-500 shadow-lg shadow-blue-900/50'
                : 'bg-slate-800 border-slate-700 hover:bg-slate-700 hover:border-slate-600'}
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <span className="text-2xl">{lang.flag}</span>
            <span className={`text-sm font-medium ${selectedLang.code === lang.code ? 'text-white' : 'text-slate-300'}`}>
              {lang.name}
            </span>
            {selectedLang.code === lang.code && (
              <div className="absolute top-2 right-2">
                <Check className="w-4 h-4 text-white" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};