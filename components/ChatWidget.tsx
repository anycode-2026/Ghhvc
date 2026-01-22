
import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Image as ImageIcon, Loader2 } from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';
import { getChats, sendChatMessage } from '../services/storageService';

interface ChatWidgetProps {
    currentUser: UserProfile;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ currentUser }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [chats, setChats] = useState<ChatMessage[]>([]);
    const [text, setText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchChats = () => {
            const allChats = getChats();
            setChats(allChats.filter(c => c.userId === currentUser.id));
        };
        fetchChats();
        const interval = setInterval(fetchChats, 2000); // Poll for updates
        return () => clearInterval(interval);
    }, [currentUser.id]);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [chats, isOpen]);

    const handleSend = () => {
        if (!text.trim()) return;
        const msg: ChatMessage = {
            id: Date.now().toString(),
            sender: 'USER',
            userId: currentUser.id,
            userName: currentUser.name,
            text: text,
            timestamp: new Date().toISOString(),
            read: false
        };
        sendChatMessage(msg);
        setText('');
        setChats(getChats().filter(c => c.userId === currentUser.id));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
             const msg: ChatMessage = {
                id: Date.now().toString(),
                sender: 'USER',
                userId: currentUser.id,
                userName: currentUser.name,
                text: 'Sent an image',
                image: reader.result as string,
                timestamp: new Date().toISOString(),
                read: false
            };
            sendChatMessage(msg);
            setChats(getChats().filter(c => c.userId === currentUser.id));
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="fixed bottom-4 right-4 z-[100] flex flex-col items-end">
            {isOpen && (
                <div className="mb-4 w-[90vw] max-w-[350px] bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden animate-fade-in-up h-[450px]">
                    
                    {/* Header */}
                    <div className="p-3 bg-gradient-to-r from-blue-900/40 to-black border-b border-white/5 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                             <div className="relative">
                                 <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse absolute top-0 right-0"></div>
                                 <MessageSquare size={16} className="text-white"/>
                             </div>
                             <div>
                                 <h3 className="font-bold text-white text-sm">Live Support</h3>
                                 <p className="text-[10px] text-slate-400 leading-none">Typical reply: 5m</p>
                             </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-colors"><X size={16} className="text-slate-400 hover:text-white"/></button>
                    </div>
                    
                    {/* Chat Area */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-hide">
                        {chats.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-60">
                                <MessageSquare size={32} className="mb-2"/>
                                <p className="text-xs">How can we help?</p>
                            </div>
                        )}
                        {chats.map((c, i) => (
                            <div key={i} className={`flex ${c.sender === 'USER' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-2.5 rounded-2xl text-sm ${c.sender === 'USER' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-[#1a1a1a] border border-white/5 text-slate-200 rounded-bl-sm'}`}>
                                    {c.image && <img src={c.image} alt="upload" className="w-full rounded-lg mb-2 border border-white/10" />}
                                    <p>{c.text}</p>
                                    <p className="text-[9px] opacity-50 text-right mt-1">{new Date(c.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-2 bg-black/40 border-t border-white/5 flex gap-2 items-end">
                        <label className="p-2 hover:bg-white/5 rounded-full cursor-pointer text-slate-400 hover:text-white transition-colors">
                            <ImageIcon size={18}/>
                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload}/>
                        </label>
                        <div className="flex-1 bg-white/5 border border-white/5 rounded-2xl flex items-center pr-1">
                             <input 
                                className="w-full bg-transparent px-3 py-2 text-xs text-white focus:outline-none placeholder:text-slate-600"
                                placeholder="Type a message..."
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button onClick={handleSend} className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all shadow-lg shadow-blue-900/20">
                                <Send size={14}/>
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95 z-50"
            >
                {isOpen ? <X size={20}/> : <MessageSquare size={20}/>}
            </button>
        </div>
    );
};
