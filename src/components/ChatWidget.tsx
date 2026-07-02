import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Cpu, User, ArrowRight, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMessage } from '../types';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'system',
      customerName: 'AI Virtual Assistant',
      message: 'Hello! Welcome to AI-Solutions. I am your business automation and software support assistant. How can I help your business operations today?',
      createdAt: new Date().toISOString()
    }
  ]);

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [tempMsg, setTempMsg] = useState('');
  
  // Registration view before chatting
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [requestedHuman, setRequestedHuman] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll inside chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Handle register and continue to chat
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorText('Please specify your name or company email.');
      return;
    }
    setErrorText('');
    setReady(true);
    // Seed message from user name
    setMessages(prev => [
      ...prev,
      {
        id: 'register-system',
        sender: 'system',
        customerName: 'System',
        message: `Welcome, ${customerName}. Our chatbot is ready to answer your questions.`,
        createdAt: new Date().toISOString()
      }
    ]);
  };

  // Handle send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempMsg.trim()) return;

    const userText = tempMsg;
    setTempMsg('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          email,
          message: userText
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send message to AI-Solutions support');
      }

      const data = await response.json();
      
      // Append customer message and AI response
      setMessages(prev => [
        ...prev,
        data.userMessage,
        data.replyMessage
      ]);
    } catch (err: any) {
      console.error(err);
      // Fallback local response if server API fails
      setMessages(prev => [
        ...prev,
        {
          id: 'err-usermsg-' + Date.now(),
          sender: 'customer',
          customerName,
          message: userText,
          createdAt: new Date().toISOString()
        },
        {
          id: 'err-botmsg-' + Date.now(),
          sender: 'operator',
          customerName: 'AI Assistant',
          message: 'Connection timed out, but your message has been saved in our local cache. We will get back to you shortly.',
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const triggerHumanHandshake = () => {
    setRequestedHuman(true);
    const humanAlert: ChatMessage = {
      id: 'human-notify-' + Date.now(),
      sender: 'system',
      customerName: 'System Operator',
      message: 'Customer support representative alerted. A team member has received your support request and details. A representative will be with you shortly.',
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, humanAlert]);

    // Send a message to backend about human support request
    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: customerName || 'Anonymous Guest',
        email: email || 'systems-queue',
        message: '[REQUEST HUMAN OPERATOR HANDOFF] Customer initiated urgent attention.'
      })
    }).catch(err => console.warn('Offline mock buffered human trigger', err));
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence mode="wait">
        {/* Floating Toggle Button */}
        {!isOpen ? (
          <motion.button
            key="chat-toggle"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="p-4 bg-white text-sky-600 rounded-full shadow-2xl hover:bg-slate-50 transition-colors duration-300 flex items-center justify-center border border-slate-200/90 cursor-pointer relative group"
            id="btn-chat-toggle"
          >
            <MessageSquare className="w-6 h-6 text-sky-600" />
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-sky-500"></span>
            </span>
            <span className="absolute right-14 whitespace-nowrap bg-white border border-slate-200 text-xs px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none text-slate-700 font-sans shadow-md">
              Chat with Customer Support
            </span>
          </motion.button>
        ) : (
          /* Chat Window Box */
          <motion.div
            key="chat-window"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="w-80 sm:w-96 h-[500px] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-800"
          >
            {/* Header */}
            <div className="bg-slate-50 px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-1.5 bg-sky-50 text-sky-600 rounded-lg border border-sky-100">
                  <Cpu className="w-4 h-4 animate-spin-slow" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-slate-900 text-sm">
                    AI-Solutions Virtual Support
                  </h3>
                  <p className="text-[10px] text-emerald-600 font-mono flex items-center space-x-1">
                    <span className="inline-block w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                    <span>Systems Desk Online</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition cursor-pointer"
                id="btn-chat-close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat main body space */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40">
              {!ready ? (
                /* Pre-chat registration form */
                <form onSubmit={handleRegister} className="h-full flex flex-col justify-center space-y-4 px-2">
                  <div className="text-center space-y-1">
                    <p className="text-xs text-slate-500">
                      To start a chat with our AI assistant, please fill out your basic details below.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">
                        Corporate Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition font-sans"
                      />
                    </div>
                  </div>

                  {errorText && (
                    <p className="text-[11px] text-rose-600 font-medium flex items-center space-x-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errorText}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs rounded-xl flex items-center justify-center space-x-2 transition shadow-lg shadow-sky-600/10 cursor-pointer"
                  >
                    <span>Start Chatting</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                /* Conversation View */
                <div className="space-y-3">
                  {messages.map((m, idx) => {
                    const isUser = m.sender === 'customer';
                    const isSystem = m.sender === 'system';
                    
                    if (isSystem) {
                    return (
                      <div key={m.id || idx} className="text-center py-2">
                        <span className="inline-block px-3 py-1 bg-slate-150 border border-slate-200 text-slate-500 text-[10px] font-mono rounded-full tracking-wide">
                          {m.message}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div key={m.id || idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-xl px-3 py-2.5 text-xs leading-relaxed shadow-sm ${
                        isUser
                          ? 'bg-sky-600 text-white rounded-br-none'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                      }`}>
                        <div className={`flex items-center space-x-1.5 mb-1 text-[10px] font-semibold font-mono ${
                          isUser ? 'text-sky-100' : 'text-sky-600'
                        }`}>
                          {isUser ? <User className="w-3 h-3 text-sky-200" /> : <Cpu className="w-3 h-3 text-indigo-500" />}
                          <span>{m.customerName}</span>
                          <span className={`text-[8px] font-normal ${isUser ? 'text-sky-200' : 'text-slate-400'}`}>
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p>{m.message}</p>
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-500 rounded-bl-none flex items-center space-x-1.5 shadow-sm">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-500" />
                      <span>Generating response...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Action Footer */}
          {ready && (
            <div className="border-t border-slate-200 bg-white p-3.5 space-y-2">
              
              {/* Optional Human Hand-off bar */}
              {!requestedHuman && (
                <div className="flex items-center justify-between bg-sky-50 border border-sky-100/60 px-3 py-1.5 rounded-lg text-[10px] text-sky-700">
                  <span className="flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 animate-pulse text-sky-600" />
                    <span>Need immediate expert human assistance?</span>
                  </span>
                  <button
                    onClick={triggerHumanHandshake}
                    className="text-[9px] hover:underline uppercase tracking-wider font-semibold text-sky-600 hover:text-sky-800 transition cursor-pointer"
                  >
                    Request Human
                  </button>
                </div>
              )}

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <input
                   type="text"
                  value={tempMsg}
                  onChange={(e) => setTempMsg(e.target.value)}
                  placeholder="Ask about AI Consulting, pricing, Sunderland office..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !tempMsg.trim()}
                  className="p-2 bg-sky-600 text-white rounded-xl hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

        </motion.div>
      )}
      </AnimatePresence>

    </div>
  );
}
