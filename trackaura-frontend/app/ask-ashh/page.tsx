'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../components/layout/PageContainer';
import { useChatStore, ChatMessage } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import {
  Sparkles, Send, Loader2, ArrowLeft, Zap, HelpCircle,
  TrendingUp, Shield, RotateCcw, Bot, Mic, MicOff, Volume2, VolumeX
} from 'lucide-react';
import { FireLoader } from '../../components/common/FireLoader';

const quickPrompts = [
  { icon: <HelpCircle size={14} />, text: 'Why am I slipping?', color: '#8B5CF6' },
  { icon: <TrendingUp size={14} />, text: 'Suggest a better routine', color: '#3B82F6' },
  { icon: <Zap size={14} />, text: 'How to rescue my streak?', color: '#F59E0B' },
  { icon: <Shield size={14} />, text: 'Am I burning out?', color: '#EF4444' },
  { icon: <RotateCcw size={14} />, text: 'Help me get back on track', color: '#10B981' },
];

function ChatBubble({ msg, isLast }: { msg: ChatMessage; isLast: boolean }) {
  const isUser = msg.role === 'user';
  const [speaking, setSpeaking] = React.useState(false);

  const toggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(msg.message);
      utterance.rate = 1.0;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 group`}>
      <div className={`flex items-start gap-2.5 max-w-[85%] ${isUser ? 'flex-row-reverse' : ''}`}>
        {/* Avatar */}
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
            isUser
              ? 'bg-[var(--card)] border-[var(--border)]'
              : 'bg-[var(--accent)]/10 border-[var(--accent)]/30 shadow-[0_0_10px_rgba(34,197,94,0.1)]'
          }`}
        >
          {isUser ? (
            <span className="text-xs font-bold text-[var(--muted)]">U</span>
          ) : (
            <Sparkles size={14} className="text-[var(--accent)]" />
          )}
        </div>

        {/* Message bubble */}
        <div
          className={`relative px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? 'bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] rounded-tr-md'
              : 'bg-[var(--accent)]/10 text-[var(--foreground)] rounded-tl-md border border-[var(--accent)]/20 shadow-[0_0_10px_rgba(34,197,94,0.05)]'
          }`}
        >
          {msg.message || (
            <span className="flex items-center gap-2 text-gray-400">
              <span className="flex gap-1">
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </span>
          )}
          {/* Streaming cursor */}
          {msg.isStreaming && msg.message && (
            <span className="inline-block w-1.5 h-4 bg-purple-500 ml-0.5 animate-pulse rounded-sm align-text-bottom" />
          )}

          {/* Voice AI speak button for AI replies */}
          {!isUser && msg.message && !msg.isStreaming && (
            <button
              onClick={toggleSpeech}
              className={`ml-2 inline-flex items-center p-1 rounded-md transition-colors ${
                speaking ? 'text-green-400 bg-green-500/20' : 'text-gray-400 hover:text-white opacity-0 group-hover:opacity-100'
              }`}
              title={speaking ? 'Stop Voice' : 'Listen with Voice AI'}
            >
              {speaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AskAsHHPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { messages, isStreaming, isLoading, fetchHistory, sendMessage } = useChatStore();
  const [input, setInput] = React.useState('');
  const [isListening, setIsListening] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const toggleListening = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(prev => (prev ? `${prev} ${transcript}` : transcript));
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  React.useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Auto-scroll to bottom on new messages
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;
    if (!isAuthenticated) { router.push('/login'); return; }
    sendMessage(input.trim());
    setInput('');
    inputRef.current?.focus();
  };

  const handleQuickPrompt = (text: string) => {
    if (isStreaming) return;
    if (!isAuthenticated) { router.push('/login'); return; }
    sendMessage(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <PageContainer>
      <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200 dark:border-gray-800">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-center justify-center shadow-[0_0_15px_rgba(34,197,94,0.1)]">
              <Sparkles size={18} className="text-[var(--accent)]" />
            </div>
            <div>
              <h1 className="text-lg font-bold flex items-center gap-2 text-[var(--foreground)]">
                Ask AsHH
                <span className="text-[10px] bg-[var(--accent)] text-black px-1.5 py-0.5 rounded-full font-bold uppercase border border-[var(--accent)]/50">
                  Premium
                </span>
              </h1>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Your AI Habit Coach — Personalized & Real-time
              </p>
            </div>
          </div>

          {/* Online indicator */}
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-gray-500">Online</span>
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto px-2 py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <FireLoader size="md" text="Loading conversation..." />
            </div>
          ) : messages.length === 0 ? (
            /* Welcome screen */
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-20 h-20 rounded-2xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 shadow-[0_0_30px_rgba(34,197,94,0.1)] flex items-center justify-center mb-6">
                <Bot size={36} className="text-[var(--accent)]" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-[var(--foreground)]">Hey! I&apos;m AsHH 👋</h2>
              <p className="text-[var(--muted)] mb-8 max-w-md text-sm leading-relaxed">
                Your personal AI habit coach. I know your patterns, streaks, and weak spots.
                Ask me anything about your habits — I&apos;ll give you real, data-backed advice.
              </p>

              {/* Quick prompts */}
              <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                {quickPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickPrompt(prompt.text)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:shadow-md transition-all text-sm text-gray-700 dark:text-gray-300 hover:border-purple-300 dark:hover:border-purple-700 group"
                  >
                    <span style={{ color: prompt.color }} className="opacity-70 group-hover:opacity-100 transition-opacity">
                      {prompt.icon}
                    </span>
                    {prompt.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <ChatBubble key={i} msg={msg} isLast={i === messages.length - 1} />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input area */}
        <div className="pt-3 pb-2 border-t border-gray-200 dark:border-gray-800">
          {/* Quick prompt chips when chat is active */}
          {messages.length > 0 && !isStreaming && (
            <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide">
              {quickPrompts.slice(0, 3).map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleQuickPrompt(prompt.text)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400 hover:border-purple-300 dark:hover:border-purple-700 transition-colors whitespace-nowrap bg-white dark:bg-gray-800/50"
                >
                  <span style={{ color: prompt.color }}>{prompt.icon}</span>
                  {prompt.text}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <div className="flex-1 relative flex items-center">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? 'Listening to your voice...' : isStreaming ? 'AsHH is thinking...' : 'Ask AsHH anything about your habits...'}
                disabled={isStreaming}
                className={`w-full px-4 py-3 pr-12 rounded-xl border bg-[var(--card)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-[var(--muted)] ${
                  isListening ? 'border-red-500 ring-red-500/30 animate-pulse' : 'border-[var(--border)] focus:ring-[var(--accent)] focus:border-[var(--accent)]'
                }`}
                id="ashh-chat-input"
              />
              <button
                type="button"
                onClick={toggleListening}
                className={`absolute right-3 p-1.5 rounded-lg transition-colors ${
                  isListening ? 'text-red-400 bg-red-500/20 animate-pulse' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
                title={isListening ? 'Listening...' : 'Voice Input (Speech-to-Text)'}
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isStreaming}
              className="w-11 h-11 rounded-xl bg-[var(--accent)] text-black flex items-center justify-center hover:bg-[var(--accent-hover)] transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-md shadow-[var(--accent)]/20"
              id="ashh-send-button"
            >
              {isStreaming ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </div>
          <p className="text-[10px] text-gray-400 text-center mt-2">
            AsHH uses your habit data for personalized coaching. Responses are AI-generated.
          </p>
        </div>
      </div>
    </PageContainer>
  );
}
