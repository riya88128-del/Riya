import React, { useState } from 'react';
import { MessageCircle, Search, Send, Trash2, Shield, User, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { ChatMessage } from '../../types';

interface AdminChatConsoleProps {
  messages: ChatMessage[];
  adminToken: string | null;
  onRefresh: () => void;
}

export default function AdminChatConsole({ messages, adminToken, onRefresh }: AdminChatConsoleProps) {
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [operatorReply, setOperatorReply] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);
  const [threadQuery, setThreadQuery] = useState('');

  // Group messages into conversations/threads based on customer identification
  // We can group by email or conversationId or customerName. Let's group by customerName + email.
  const threadsMap: { [key: string]: { name: string; email: string; lastActivity: Date; messages: ChatMessage[] } } = {};

  messages.forEach(m => {
    // Generate a unique key for grouping
    const groupKey = (m as any).conversationId || m.email || m.customerName || 'anonymous_thread';
    const msgDate = new Date(m.createdAt);

    if (!threadsMap[groupKey]) {
      threadsMap[groupKey] = {
        name: m.customerName || 'Anonymous Client',
        email: m.email || 'no-email@traced',
        lastActivity: msgDate,
        messages: []
      };
    }

    threadsMap[groupKey].messages.push(m);
    if (msgDate > threadsMap[groupKey].lastActivity) {
      threadsMap[groupKey].lastActivity = msgDate;
    }
  });

  // Convert to sorted array of threads (newest/most-active first)
  const threads = Object.keys(threadsMap).map(key => ({
    id: key,
    ...threadsMap[key]
  })).sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime());

  // Filter threads by query
  const filteredThreads = threads.filter(t => {
    return t.name.toLowerCase().includes(threadQuery.toLowerCase()) ||
           t.email.toLowerCase().includes(threadQuery.toLowerCase()) ||
           t.messages.some(m => m.message.toLowerCase().includes(threadQuery.toLowerCase()));
  });

  // Calculate selected thread details
  const activeThreadKey = selectedThread || (filteredThreads.length > 0 ? filteredThreads[0].id : null);
  const activeThread = activeThreadKey ? threadsMap[activeThreadKey] : null;

  // Render sorted thread dialogues (oldest to newest for scrolling balloon timeline)
  const conversationMessages = activeThread
    ? [...activeThread.messages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    : [];

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operatorReply.trim() || !activeThreadKey || !activeThread) return;

    setReplyLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          customerName: 'System Operator',
          email: 'operator-desk@ai-solutions.com',
          message: operatorReply,
          sender: 'operator',
          conversationId: activeThreadKey
        })
      });

      if (response.ok) {
        setOperatorReply('');
        onRefresh();
      }
    } catch (err) {
      console.error('Fatal reply transit failure:', err);
    } finally {
      setReplyLoading(false);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!window.confirm('Delete this message log permanently?')) return;
    try {
      const response = await fetch(`/api/messages/${msgId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-lg h-[650px] flex flex-col md:flex-row text-left">
      
      {/* LEFT DRAWER: THREAD PARTICIPANTS LIST */}
      <div className="w-full md:w-80 border-r border-slate-800 flex flex-col h-1/2 md:h-full bg-slate-950/40">
        
        {/* Search header bar */}
        <div className="p-4 border-b border-slate-800 space-y-3 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center space-x-1">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Floating Chat Logs ({threads.length})</span>
            </span>
            <button onClick={onRefresh} className="p-1 text-slate-500 hover:text-white transition" title="Reload message caches">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-600 w-3.5 h-3.5" />
            <input
              type="text"
              value={threadQuery}
              onChange={(e) => setThreadQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-slate-950 border border-slate-800/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Live list block */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-850/60">
          {filteredThreads.length > 0 ? (
            filteredThreads.map((thr) => {
              const isActive = thr.id === activeThreadKey;
              const lastMsg = thr.messages[thr.messages.length - 1];
              return (
                <button
                  key={thr.id}
                  onClick={() => setSelectedThread(thr.id)}
                  className={`w-full p-4 text-left transition flex flex-col space-y-1 cursor-pointer select-none ${
                    isActive ? 'bg-cyan-500/10 border-l-2 border-l-cyan-400' : 'hover:bg-slate-900/30'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white truncate max-w-[150px]">{thr.name}</span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {thr.lastActivity.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 truncate font-mono select-none">{thr.email}</div>
                  <p className="text-[11px] text-slate-400 truncate italic select-none mt-1">
                    {lastMsg ? `"${lastMsg.message}"` : 'No dialogues'}
                  </p>
                </button>
              );
            })
          ) : (
            <div className="py-12 p-4 text-center text-slate-600 font-mono text-xs">
              Zero conversations traced.
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: CHATROOM CONSOLE */}
      <div className="flex-1 flex flex-col h-1/2 md:h-full bg-slate-900/60 relative">
        {activeThread ? (
          <>
            {/* Header Area */}
            <div className="p-4 border-b border-slate-800 bg-slate-950/20 flex items-center justify-between shrink-0">
              <div className="text-left">
                <h4 className="text-white text-xs font-semibold uppercase font-mono tracking-wide">
                  Active Dialogue: <span className="text-cyan-400">{activeThread.name}</span>
                </h4>
                <p className="text-[10px] text-slate-500 font-mono leading-none mt-1 select-all">Direct Tunnel: {activeThread.email}</p>
              </div>
              <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/15 text-[8.5px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                ID: {activeThreadKey?.substring(0, 8)}...
              </span>
            </div>

            {/* scrolling dialogues */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {conversationMessages.map((msg, i) => {
                const isCustomer = msg.sender === 'customer';
                const isOperator = msg.sender === 'operator';
                const isAI = msg.sender === 'ai';

                return (
                  <div key={msg.id || i} className={`flex ${isCustomer ? 'justify-start' : 'justify-end'} group items-end space-x-2`}>
                    
                    {/* Customer Icon inside bubble list */}
                    {isCustomer && (
                      <div className="w-6 h-6 rounded-full bg-slate-950 border border-slate-800 text-slate-400 flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </div>
                    )}

                    {/* Chat Bubble Container */}
                    <div className="max-w-[70%] space-y-1">
                      <div className={`p-3.5 rounded-2xl text-[11.5px] leading-relaxed font-sans text-left ${
                        isCustomer
                          ? 'bg-slate-950/90 border border-slate-800/80 text-slate-200 rounded-bl-none'
                          : isAI
                          ? 'bg-rose-500/10 border border-rose-500/15 text-rose-300 rounded-br-none'
                          : 'bg-cyan-500 text-white rounded-br-none font-medium'
                      }`}>
                        
                        {/* Name Header in Bubble */}
                        <div className="flex items-center space-x-1.5 text-[9px] font-mono uppercase font-bold tracking-wider mb-1 opacity-70">
                          {isAI && <Sparkles className="w-3 h-3 text-rose-400" />}
                          {isOperator && <Shield className="w-3 h-3 text-white" />}
                          <span>{msg.customerName}</span>
                          <span className="text-[8px] font-normal lowercase font-sans opacity-60">({msg.sender})</span>
                        </div>

                        {/* Content text */}
                        <p className="whitespace-pre-wrap">{msg.message}</p>
                      </div>

                      {/* Msg Details & deletion */}
                      <div className={`flex items-center justify-between text-[9px] font-mono text-slate-500 mt-1 px-1 select-none`}>
                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-450 transition-all font-bold ml-3"
                          title="Erase log"
                        >
                          Erase Log
                        </button>
                      </div>
                    </div>

                    {/* Operator Icon */}
                    {isOperator && (
                      <div className="w-6 h-6 rounded-full bg-cyan-600 text-white flex items-center justify-center shrink-0">
                        <Shield className="w-3.5 h-3.5" />
                      </div>
                    )}

                    {/* AI Icon */}
                    {isAI && (
                      <div className="w-6 h-6 rounded-full bg-slate-950 border border-rose-500/25 text-rose-400 flex items-center justify-center shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                    )}

                  </div>
                );
              })}
            </div>

            {/* MESSAGE DRAFT INPUT FIELD */}
            <form onSubmit={handleSendReply} className="p-4 border-t border-slate-800 bg-slate-950/20 shrink-0 flex items-center gap-3">
              <input
                type="text"
                value={operatorReply}
                onChange={(e) => setOperatorReply(e.target.value)}
                placeholder="Compose reply message signal as System Operator..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-sans"
              />
              <button
                type="submit"
                disabled={replyLoading || !operatorReply.trim()}
                className="p-3 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 rounded-xl text-white transition flex items-center justify-center cursor-pointer font-bold shadow-lg shadow-cyan-500/10"
              >
                {replyLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-6 space-y-3 font-mono">
            <MessageCircle className="w-10 h-10 text-slate-700 animate-pulse" />
            <p className="text-xs">No Dialogue Threads are currently available.</p>
          </div>
        )}
      </div>

    </div>
  );
}
