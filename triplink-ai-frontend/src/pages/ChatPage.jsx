import { useState, useEffect, useRef } from 'react';
import { Search, MoreVertical, Send, Smile, Phone, Video, Shield, CheckCircle2, Ban, Flag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import socketService from '../services/socket';
import { format } from 'date-fns';

const ChatPage = () => {
    const [companions, setCompanions] = useState([]);
    const [requests, setRequests] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(true);
    const [showMenu, setShowMenu] = useState(false);
    const [showEmojis, setShowEmojis] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    
    // Auth user info for message differentiation
    const getUserId = () => {
        try {
            const token = localStorage.getItem('triplink_token');
            if (!token) return null;
            return JSON.parse(atob(token.split('.')[1])).userId;
        } catch { return null; }
    };
    const userId = getUserId();

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        fetchConversations();
        
        // Connect socket
        socketService.connect();

        // Socket listeners
        socketService.onChatHistory((data) => {
            setMessages(data.messages);
        });

        socketService.onNewMessage((msg) => {
            setMessages(prev => [...prev, msg]);
        });

        socketService.onError((err) => {
            toast.error(err.message || 'Chat error');
        });

        return () => {
            socketService.off('chatHistory');
            socketService.off('newMessage');
            socketService.off('error');
            socketService.disconnect();
        };
    }, []);

    const fetchConversations = async () => {
        try {
            const [compRes, reqRes] = await Promise.all([
                api.get('/companions/my'),
                api.get('/companions/requests')
            ]);
            
            setCompanions(compRes.data.data.companions);
            // Only show received requests that are pending
            const pendingReceived = reqRes.data.data.received.filter(r => r.status === 'pending');
            setRequests(pendingReceived);

            if (compRes.data.data.companions.length > 0 && !activeChat) {
                handleSelectChat(compRes.data.data.companions[0]);
            }
        } catch (error) {
            console.error("Failed to load conversations", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectChat = (companion) => {
        setActiveChat(companion);
        setMessages([]); // clear while loading
        socketService.joinChat(companion.companionId);
        socketService.getHistory(companion.companionId, 1);
    };

    const handleSend = () => {
        if (!inputValue.trim() || !activeChat) return;
        
        socketService.sendMessage(
            activeChat.companionId, 
            activeChat.user.id, 
            inputValue
        );
        
        setInputValue('');
    };

    const handleRespondRequest = async (requestId, status) => {
        try {
            await api.put(`/companions/request/${requestId}`, { status });
            toast.success(`Request ${status}`);
            fetchConversations(); // refresh lists
        } catch (error) {
            toast.error("Failed to update request");
        }
    };

    const handleBlockUser = async () => {
        if (!activeChat) return;
        try {
            await api.post(`/companions/block/${activeChat.user.id}`);
            toast.success('User blocked successfully');
            setShowMenu(false);
            setActiveChat(null);
            setMessages([]);
            fetchConversations();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to block user');
        }
    };

    const handleReportUser = async () => {
        if (!activeChat) return;
        try {
            await api.post(`/companions/report/${activeChat.user.id}`, { reason: 'Reported from chat' });
            toast.success('User reported. Our team will review.');
            setShowMenu(false);
            setActiveChat(null);
            setMessages([]);
            fetchConversations();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to report user');
        }
    };

    const filteredCompanions = companions.filter(comp => 
        comp.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (comp.sharedCity && comp.sharedCity.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const EMOJI_LIST = ['😀','😂','❤️','🔥','👍','🙏','✈️','🌍','📸','🏔️','🌅','🍕','🎉','😎','🤝','💬'];

    const insertEmoji = (emoji) => {
        setInputValue(prev => prev + emoji);
        setShowEmojis(false);
    };

    return (
        <div className="h-[calc(100vh-96px)] -mx-8 -mb-12 flex overflow-hidden border-t border-gray-100">
            
            {/* PANEL 2: CONVERSATIONS LIST */}
            <div className="w-[320px] bg-white border-r border-gray-100 flex flex-col z-10">
                <div className="p-8 pb-4">
                    <h2 className="text-xl font-bold text-text-dark mb-6">Recent</h2>
                    <div className="relative mb-6">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search experiences..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-gray-50 rounded-full py-3 pl-11 pr-4 text-sm font-medium outline-none border border-transparent focus:border-blue-100 focus:bg-white transition-all shadow-sm" 
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 pb-4 scrollbar-hide space-y-1">
                    
                    {/* Pending Requests Section */}
                    {requests.length > 0 && (
                        <div className="mb-6">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-4 mb-3">Pending Requests</h3>
                            {requests.map(req => (
                                <div key={req.id} className="p-4 bg-orange-50/50 rounded-3xl border border-orange-100 mb-2">
                                    <div className="flex items-center gap-3 mb-3">
                                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${req.sender.name}`} className="w-10 h-10 rounded-full bg-white border border-orange-200" alt="" />
                                        <div>
                                            <span className="block font-bold text-sm text-text-dark">{req.sender.name}</span>
                                            <span className="block text-[10px] text-text-medium">{req.tripCity}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => handleRespondRequest(req.id, 'accepted')} className="flex-1 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-colors">Accept</button>
                                        <button onClick={() => handleRespondRequest(req.id, 'rejected')} className="flex-1 py-2 bg-gray-200 text-text-dark text-xs font-bold rounded-xl hover:bg-gray-300 transition-colors">Reject</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Companions List */}
                    {loading ? (
                        <div className="flex justify-center p-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div></div>
                    ) : filteredCompanions.length > 0 ? (
                        filteredCompanions.map((comp) => {
                            const isActive = activeChat?.companionId === comp.companionId;
                            return (
                                <div 
                                    key={comp.companionId} 
                                    onClick={() => handleSelectChat(comp)}
                                    className={`flex items-center gap-4 px-4 py-4 cursor-pointer transition-all ${isActive ? 'bg-blue-50/40 rounded-[32px]' : 'hover:bg-gray-50 rounded-[32px]'}`}
                                >
                                    <div className={`relative p-1 ${isActive ? 'bg-primary rounded-full' : ''}`}>
                                        <img src={comp.user.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comp.user.name}`} className="w-12 h-12 rounded-full border-[3px] border-white shadow-sm object-cover bg-white" alt="" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className={`font-bold text-sm truncate ${isActive ? 'text-text-dark' : 'text-text-medium'}`}>{comp.user.name}</span>
                                            <span className="text-[10px] font-bold text-gray-400">
                                                {format(new Date(comp.connectedAt), 'MMM d')}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <p className={`text-xs truncate font-medium ${isActive ? 'text-primary' : 'text-text-light'}`}>
                                                {comp.sharedCity || "Tap to chat"}
                                            </p>
                                            {comp.sharedCity && (
                                                <span className="text-[9px] font-bold text-gray-300 uppercase tracking-tighter ml-1">Location</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : searchQuery ? (
                        <div className="p-8 text-center bg-gray-50 rounded-[32px] border border-dashed border-gray-200">
                             <p className="text-sm font-bold text-text-medium">No matches found</p>
                             <p className="text-[10px] text-text-light uppercase tracking-widest mt-1">Try another name or city</p>
                        </div>
                    ) : companions.length > 0 && (
                        <div className="p-8 text-center opacity-40">
                             <p className="text-xs font-bold text-text-medium">Select a conversation</p>
                        </div>
                    )}
                </div>
            </div>

            {/* PANEL 3: MAIN CHAT */}
            <div className="flex-1 bg-[#F8FAFC] flex flex-col relative">
                {activeChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="bg-transparent border-b border-gray-200/50 p-6 px-10 flex justify-between items-center z-10">
                            <div className="flex items-center gap-4">
                                <img src={activeChat.user.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeChat.user.name}`} className="w-12 h-12 object-cover rounded-full border-2 border-white shadow-sm" alt="" />
                                <div>
                                    <h3 className="font-bold text-lg text-text-dark leading-none">{activeChat.user.name}</h3>
                                </div>
                            </div>
                            <div className="flex gap-4 relative">
                                <button onClick={() => setShowMenu(!showMenu)} className="p-3 text-gray-400 hover:text-text-dark hover:bg-white rounded-xl transition-all"><MoreVertical className="w-5 h-5" /></button>
                                
                                {/* Block/Report Dropdown */}
                                {showMenu && (
                                    <div className="absolute right-0 top-14 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 w-52 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <button onClick={handleBlockUser} className="w-full flex items-center gap-3 px-5 py-3 text-sm font-semibold text-text-dark hover:bg-red-50 hover:text-red-600 transition-colors">
                                            <Ban className="w-4 h-4" /> Block User
                                        </button>
                                        <button onClick={handleReportUser} className="w-full flex items-center gap-3 px-5 py-3 text-sm font-semibold text-text-dark hover:bg-red-50 hover:text-red-600 transition-colors">
                                            <Flag className="w-4 h-4" /> Report User
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-10 flex flex-col gap-6 scrollbar-hide">
                            <div className="flex items-center gap-4 my-4 opacity-40">
                                <div className="flex-1 h-px bg-gray-400"></div>
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                    Chat Started
                                </span>
                                <div className="flex-1 h-px bg-gray-400"></div>
                            </div>

                            {messages.map((msg, i) => {
                                const isMe = msg.senderId === userId;
                                return (
                                    <div key={msg._id || i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                        {!isMe && (
                                            <div className="flex gap-3 max-w-[70%]">
                                                <img src={activeChat.user.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeChat.user.name}`} className="w-8 h-8 rounded-full border border-white shadow-sm mt-auto" alt="" />
                                                <div>
                                                    <div className="px-6 py-4 bg-white text-text-dark text-[13px] font-medium rounded-3xl rounded-bl-none shadow-sm border border-gray-100">
                                                        {msg.message}
                                                    </div>
                                                    <div className="text-[9px] font-bold text-gray-400 mt-2 px-2">
                                                        {format(new Date(msg.createdAt), 'hh:mm a')}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        {isMe && (
                                            <div className="flex gap-3 max-w-[70%] flex-row-reverse">
                                                <div>
                                                    <div className="px-6 py-4 bg-primary text-white text-[13px] font-medium rounded-3xl rounded-br-none shadow-md">
                                                        {msg.message}
                                                    </div>
                                                    <div className="flex justify-end items-center gap-1 mt-2 text-[9px] font-bold text-gray-400 px-2">
                                                        <span>{format(new Date(msg.createdAt), 'hh:mm a')}</span>
                                                        <CheckCircle2 className="w-3 h-3 text-primary" />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Bottom Input */}
                        <div className="bg-transparent p-6 px-10 relative">
                            {/* Inner white container */}
                            <div className="bg-white rounded-[40px] px-2 py-2 flex items-center shadow-lg shadow-black/5 max-w-4xl mx-auto border border-gray-100">
                                <input 
                                    type="text" 
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Type your message..." 
                                    className="flex-1 bg-transparent py-3 px-4 text-sm font-medium outline-none text-text-dark" 
                                />
                                <div className="relative">
                                    <button onClick={() => setShowEmojis(!showEmojis)} className="pe-4 text-gray-400 hover:text-primary transition-all">
                                        <Smile className="w-5 h-5 text-gray-600" />
                                    </button>
                                    {showEmojis && (
                                        <div className="absolute bottom-12 right-0 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 w-64 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-xs font-bold text-text-medium uppercase tracking-widest">Quick Emojis</span>
                                                <button onClick={() => setShowEmojis(false)} className="text-gray-400 hover:text-text-dark"><X className="w-4 h-4" /></button>
                                            </div>
                                            <div className="grid grid-cols-8 gap-1">
                                                {EMOJI_LIST.map((emoji, i) => (
                                                    <button key={i} onClick={() => insertEmoji(emoji)} className="text-xl p-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                                                        {emoji}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <button 
                                    onClick={handleSend}
                                    className="p-3 bg-primary text-white rounded-full hover:bg-blue-700 transition-all transform hover:scale-105 active:scale-95 shadow-md shadow-primary/30"
                                >
                                    <Send className="w-5 h-5 -ml-0.5" />
                                </button>
                            </div>
                            
                            <div className="flex justify-center items-center gap-2 mt-6 opacity-30 select-none">
                                <span className="text-[9px] font-bold uppercase tracking-widest text-text-medium">End-to-End Encrypted by Voyager Security</span>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-40">
                        <MessageSquare className="w-16 h-16 text-primary mb-4" />
                        <p className="font-bold text-lg text-text-dark">No chat selected</p>
                        <p className="text-sm font-medium text-text-light">Select a conversation or start a new one</p>
                    </div>
                )}
            </div>
            
        </div>
    );
};

// Simple stub icon since there's no MessageSquare above
const MessageSquare = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
);

export default ChatPage;
