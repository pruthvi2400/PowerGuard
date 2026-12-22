import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bot, User, Send, X, MessageSquare, Trash2, Loader2, Maximize2, Minimize2, Expand, RefreshCcw } from 'lucide-react';
import { aiProvider } from '../../services/ai/lmStudioProvider';
import { lmStudioService } from '../../services/ai/lmStudioService';
import { Message } from '../../services/ai/aiProvider';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type WindowMode = 'compact' | 'maximized' | 'fullscreen';

interface WindowState {
  width: number;
  height: number;
  x: number;
  y: number;
}

const DEFAULT_WIDTH = 400;
const DEFAULT_HEIGHT = 600;
const MIN_WIDTH = 360;
const MIN_HEIGHT = 500;

export const AIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'connecting' | 'refreshing' | 'model_unavailable'>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<WindowMode>('compact');
  const [activeContextLength, setActiveContextLength] = useState<number | null>(null);
  const [refreshMessage, setRefreshMessage] = useState<string>('');
  
  const [winState, setWinState] = useState<WindowState>(() => {
    try {
      const saved = localStorage.getItem('powerguard_ai_window_preferences');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT, x: window.innerWidth - DEFAULT_WIDTH - 24, y: window.innerHeight - DEFAULT_HEIGHT - 24 };
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const FIXED_MODEL = 'mistralai/ministral-3-3b';
  const DISPLAY_MODEL = 'Ministral 3 3B';

  // --- Resizing & Dragging Refs ---
  const isDragging = useRef(false);
  const isResizing = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, winX: 0, winY: 0, winW: 0, winH: 0 });

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, mode]);

  useEffect(() => {
    // Save preferences
    localStorage.setItem('powerguard_ai_window_preferences', JSON.stringify(winState));
  }, [winState]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mode === 'fullscreen') {
        setMode('compact');
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mode]);

  // Handle Dragging
  const onPointerDownHeader = (e: React.PointerEvent) => {
    if (mode !== 'compact') return;
    if ((e.target as HTMLElement).closest('button')) return; // ignore buttons
    isDragging.current = true;
    dragStart.current = { ...dragStart.current, x: e.clientX, y: e.clientY, winX: winState.x, winY: winState.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMoveHeader = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    let newX = dragStart.current.winX + (e.clientX - dragStart.current.x);
    let newY = dragStart.current.winY + (e.clientY - dragStart.current.y);
    
    // Constrain to viewport loosely
    newX = Math.max(-winState.width + 100, Math.min(newX, window.innerWidth - 100));
    newY = Math.max(0, Math.min(newY, window.innerHeight - 100));

    setWinState(prev => ({ ...prev, x: newX, y: newY }));
  };

  const onPointerUpHeader = (e: React.PointerEvent) => {
    isDragging.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Handle Resizing
  const onPointerDownResize = (e: React.PointerEvent) => {
    if (mode !== 'compact') return;
    e.stopPropagation();
    isResizing.current = true;
    dragStart.current = { ...dragStart.current, x: e.clientX, y: e.clientY, winW: winState.width, winH: winState.height };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMoveResize = (e: React.PointerEvent) => {
    if (!isResizing.current) return;
    let newW = dragStart.current.winW + (e.clientX - dragStart.current.x);
    let newH = dragStart.current.winH + (e.clientY - dragStart.current.y);
    
    newW = Math.max(MIN_WIDTH, Math.min(newW, window.innerWidth * 0.95));
    newH = Math.max(MIN_HEIGHT, Math.min(newH, window.innerHeight * 0.95));

    setWinState(prev => ({ ...prev, width: newW, height: newH }));
  };

  const onPointerUpResize = (e: React.PointerEvent) => {
    isResizing.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };


  const handleRefreshAI = async () => {
    if (status === 'refreshing' || isLoading) return;
    
    if (!window.confirm('Reload PowerGuard AI?\n\nThis will:\n• Start a new conversation\n• Clear the current chat\n• Reload Ministral 3B\n• Configure the maximum supported context\n• Preserve your PowerGuard project knowledge')) {
      return;
    }

    setStatus('refreshing');
    setIsLoading(true);
    setMessages([]);
    setError(null);

    try {
      setRefreshMessage('Unloading current model...');
      await lmStudioService.unloadModel();
      
      setRefreshMessage('Detecting maximum context...');
      const modelInfo = await lmStudioService.getModelInfo();
      const maxContext = modelInfo?.max_context_length || 8192;
      
      setRefreshMessage('Loading Ministral 3 3B...');
      const loaded = await lmStudioService.loadModel(maxContext);
      
      setRefreshMessage('Configuring maximum context...');
      const actualContext = loaded?.load_config?.context_length || loaded?.config?.context_length || maxContext;
      setActiveContextLength(actualContext);
      
      setRefreshMessage('Starting new AI session...');
      setStatus('connected');
    } catch (err: any) {
      console.error(err);
      setError('LM Studio could not load the model at the requested context length. The model may have memory/resource constraints.');
      setStatus('disconnected');
      setActiveContextLength(null);
    } finally {
      setIsLoading(false);
      setRefreshMessage('');
    }
  };

  const checkHealth = async () => {
    const res = await aiProvider.healthCheck();
    if (res.connected) {
      setStatus('connected');
      if (!activeContextLength) {
        const info = await lmStudioService.getModelInfo();
        if (info && info.context_length) {
          setActiveContextLength(info.context_length);
        } else if (info && info.max_context_length) {
          setActiveContextLength(info.max_context_length);
        }
      }
    } else {
      setStatus('disconnected');
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: inputValue.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);
    setError(null);
    try {
      const responseText = await aiProvider.chat([...messages, userMsg], { 
        model: FIXED_MODEL,
        context_length: activeContextLength || undefined
      });
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: responseText, timestamp: new Date() }]);
      setStatus('connected');
    } catch (err: any) {
      setError(err.message || 'Unknown error');
      if (err.message?.includes('not currently available')) setStatus('model_unavailable');
    } finally {
      setIsLoading(false);
      setTimeout(() => textareaRef.current?.focus(), 0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-sky-600 hover:bg-sky-700 text-white rounded-full shadow-lg transition-transform hover:scale-105 z-50 flex items-center gap-2"
        aria-label="Open AI Assistant"
      >
        <Bot className="w-6 h-6" />
      </button>
    );
  }

  const getWindowStyles = (): React.CSSProperties => {
    if (mode === 'fullscreen') {
      return { top: 0, left: 0, width: '100vw', height: '100vh', borderRadius: 0 };
    }
    if (mode === 'maximized') {
      return { 
        top: '5vh', 
        left: '5vw', 
        width: '90vw', 
        height: '90vh',
        borderRadius: '16px'
      };
    }
    // Compact mode (with mobile overrides via CSS classes)
    return { 
      top: winState.y, 
      left: winState.x, 
      width: winState.width, 
      height: winState.height,
      borderRadius: '16px'
    };
  };

  // On very small screens, force compact to be fullscreen essentially via css classes
  const windowClasses = `fixed flex flex-col bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden transition-all duration-200 ease-in-out ${
    mode === 'compact' ? 'max-sm:!top-0 max-sm:!left-0 max-sm:!w-full max-sm:!h-full max-sm:!rounded-none' : ''
  }`;

  return (
    <>
      {/* Fullscreen Backdrop */}
      {(mode === 'fullscreen' || mode === 'maximized') && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity" />
      )}
      
      <div 
        className={windowClasses}
        style={getWindowStyles()}
      >
        {/* Header */}
        <div 
          ref={headerRef}
          onPointerDown={onPointerDownHeader}
          onPointerMove={onPointerMoveHeader}
          onPointerUp={onPointerUpHeader}
          className={`p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center select-none ${mode === 'compact' ? 'cursor-grab active:cursor-grabbing' : ''}`}
        >
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-sky-600" />
              PowerGuard AI Copilot
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              {status === 'connected' && <span className="text-xs text-slate-500 dark:text-slate-400">Connected • {DISPLAY_MODEL}{activeContextLength ? ` • ${Math.round(activeContextLength/1000)}K context` : ''}</span>}
              {status === 'refreshing' && <span className="text-xs text-sky-500 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> {refreshMessage || 'Refreshing AI...'}</span>}
              {status === 'disconnected' && <span className="text-xs text-red-500">Disconnected</span>}
              {status === 'connecting' && <span className="text-xs text-amber-500 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Connecting...</span>}
              {status === 'model_unavailable' && <span className="text-xs text-orange-500">Model Unavailable • {DISPLAY_MODEL}</span>}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleRefreshAI}
              disabled={status === 'refreshing' || isLoading}
              className={`p-1.5 rounded transition-colors ${status === 'refreshing' || isLoading ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-sky-600 dark:hover:text-sky-400'}`}
              title="Refresh AI"
              aria-label="Reload AI model"
            >
              {status === 'refreshing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
            </button>
            <button 
              onClick={() => setMode(mode === 'maximized' ? 'compact' : 'maximized')} 
              className="p-1.5 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors max-sm:hidden" 
              title={mode === 'maximized' ? "Restore" : "Expand"}
              aria-label="Expand AI Assistant"
            >
              {mode === 'maximized' ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button 
              onClick={() => setMode(mode === 'fullscreen' ? 'compact' : 'fullscreen')} 
              className="p-1.5 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors" 
              title={mode === 'fullscreen' ? "Exit Fullscreen" : "Fullscreen"}
              aria-label="Enter fullscreen"
            >
              {mode === 'fullscreen' ? <Minimize2 className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
            </button>
            <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1" />
            <button onClick={clearChat} className="p-1.5 text-slate-400 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-500 rounded transition-colors" title="Clear Chat" aria-label="Clear conversation">
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={() => setIsOpen(false)} className="p-1.5 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-200 rounded transition-colors" aria-label="Close AI Assistant">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50 space-y-3">
              <MessageSquare className="w-12 h-12 text-slate-400" />
              <p className="text-sm text-slate-500">
                Hi! I'm the PowerGuard AI Copilot.<br/><br/>
                I understand the PowerGuard project and can help you explore its architecture, features, and calculations.<br/><br/>
                Ask me anything about PowerGuard!
              </p>
            </div>
          )}
          
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-sky-100 text-sky-700' : 'bg-indigo-100 text-indigo-700'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`px-4 py-2.5 rounded-2xl max-w-[85%] text-sm whitespace-pre-wrap break-words ${
                msg.role === 'user' 
                  ? 'bg-sky-600 text-white rounded-tr-none' 
                  : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-tl-none shadow-sm'
              }`}>
                {msg.role === 'user' ? (
                  msg.content
                ) : (
                  <div className="markdown-body">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                        h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-2 mt-4 first:mt-0" {...props} />,
                        h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 mt-3 first:mt-0" {...props} />,
                        h3: ({node, ...props}) => <h3 className="text-base font-bold mb-2 mt-3 first:mt-0" {...props} />,
                        h4: ({node, ...props}) => <h4 className="text-sm font-bold mb-2 mt-2 first:mt-0" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc ml-5 mb-2 space-y-1" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal ml-5 mb-2 space-y-1" {...props} />,
                        li: ({node, ...props}) => <li className="pl-1" {...props} />,
                        a: ({node, ...props}) => <a className="text-sky-500 hover:underline" {...props} />,
                        blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-slate-300 dark:border-slate-600 pl-3 italic text-slate-600 dark:text-slate-400 mb-2 py-1" {...props} />,
                        code({node, className, children, ...props}) {
                          const match = /language-(\w+)/.exec(className || '');
                          const isInline = !match && !String(children).includes('\n');
                          return isInline ? (
                            <code className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-xs font-mono" {...props}>
                              {children}
                            </code>
                          ) : (
                            <div className="my-2 rounded-lg overflow-hidden bg-slate-900 border border-slate-700 max-w-full">
                              {match && (
                                <div className="px-3 py-1 bg-slate-800 text-xs text-slate-400 border-b border-slate-700 uppercase">
                                  {match[1]}
                                </div>
                              )}
                              <pre className="p-3 overflow-x-auto text-xs font-mono text-slate-50">
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              </pre>
                            </div>
                          )
                        }
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-tl-none shadow-sm flex items-center gap-2">
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Error Banner */}
        {error && (
          <div className="px-4 py-3 bg-red-50 text-red-600 border-t border-red-100 text-xs">
            <p className="font-semibold mb-1">Connection Error</p>
            <p>{error}</p>
          </div>
        )}

        {/* Input */}
        <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 relative z-10 shrink-0">
          <div className="relative flex items-end">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading || status === 'refreshing'}
              placeholder="Type a message..."
              className="w-full max-h-32 min-h-[44px] py-3 pl-4 pr-12 bg-slate-100 dark:bg-slate-900 border border-transparent rounded-2xl focus:ring-2 focus:ring-sky-500 focus:border-transparent resize-none text-sm dark:text-white cursor-text pointer-events-auto shadow-none outline-none hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading || status === 'refreshing'}
              className="absolute right-2 bottom-1.5 p-2 text-white bg-sky-600 hover:bg-sky-700 rounded-xl disabled:opacity-50 disabled:hover:bg-sky-600 transition-colors pointer-events-auto"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="flex justify-between items-center mt-2">
            <div className="text-[10px] text-slate-400 pointer-events-none">
              PowerGuard AI Copilot • Project-aware • Local AI • Read-only
            </div>
            {mode === 'compact' && (
              <button 
                onClick={() => setWinState({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT, x: window.innerWidth - DEFAULT_WIDTH - 24, y: window.innerHeight - DEFAULT_HEIGHT - 24 })}
                className="text-[10px] text-sky-600 hover:underline cursor-pointer bg-transparent border-none p-0 max-sm:hidden"
              >
                Reset Size
              </button>
            )}
          </div>
        </div>
        
        {/* Resize Handle */}
        {mode === 'compact' && (
          <div 
            onPointerDown={onPointerDownResize}
            onPointerMove={onPointerMoveResize}
            onPointerUp={onPointerUpResize}
            className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize flex items-end justify-end p-1 max-sm:hidden opacity-50 hover:opacity-100 select-none z-20"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-slate-400">
              <path d="M14 20H20V14M16 20L20 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        )}
      </div>
    </>
  );
};
