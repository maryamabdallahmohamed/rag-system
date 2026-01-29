import { useState, useRef, useEffect } from "react";
import { Settings, Bell, User, Upload, FileUp, Mic, Send, Speaker, ChevronDown } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Textarea } from "@/app/components/ui/textarea";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { VoiceRecorder } from "@/app/components/VoiceRecorder";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Message } from "@/app/pages/Dashboard";
import { normalizeMessage, formatDebugData } from "@/app/utils/messageNormalizer";

interface ChatAreaProps {
  messages: Message[];
  onSendMessage: (content: string, isVoice: boolean, audioBlob?: Blob) => void;
  onPlayAudio: (messageId: string) => void;
  onFileUpload: (files: File[]) => void;
  isLoading: boolean;
  sessionId: string | null;
}

export function ChatArea({ messages, onSendMessage, onPlayAudio, onFileUpload, isLoading }: ChatAreaProps) {
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [expandedDebug, setExpandedDebug] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendText = () => {
    if (input.trim()) {
      onSendMessage(input, false);
      setInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setUploadedFiles((prev) => [...prev, ...files]);
      onFileUpload(files);
    }
  };

  const handleVoiceRecordingComplete = (audioBlob: Blob) => {
    onSendMessage("", true, audioBlob);
    setIsRecording(false);
  };

  const toggleDebug = (messageId: string) => {
    setExpandedDebug(prev => {
      const newSet = new Set(prev);
      if (newSet.has(messageId)) {
        newSet.delete(messageId);
      } else {
        newSet.add(messageId);
      }
      return newSet;
    });
  };

  const hasUploadedDocuments = uploadedFiles.length > 0;

  return (
    <main className="flex-1 flex flex-col" aria-label="Main chat area">
      {/* Top Navigation Bar */}
      <header className="bg-[#0f0f17] border-b border-gray-800 px-6 py-4" role="banner">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-green-900/20 border border-green-600/30 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" aria-hidden="true"></div>
              <span className="text-sm text-green-400">Connected</span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f17]"
              aria-label="Settings"
            >
              <Settings className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f17]"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f17]"
              aria-label="User profile"
            >
              <User className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Chat Messages or Upload Zone */}
      <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
        {!hasUploadedDocuments && messages.length === 0 ? (
          /* Initial Upload Zone */
          <div className="max-w-3xl mx-auto flex items-center justify-center min-h-full">
            <div className="text-center">
              <div className="border-2 border-dashed border-purple-600/50 rounded-2xl p-12 bg-purple-900/10 hover:bg-purple-900/20 transition-colors">
                <div className="flex justify-center mb-6">
                  <div className="bg-purple-600/20 p-6 rounded-full">
                    <FileUp className="w-16 h-16 text-purple-400" aria-hidden="true" />
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-white mb-3">Upload your study materials</h2>
                <p className="text-gray-400 mb-6 max-w-md mx-auto">
                  Upload your study materials to get started.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  aria-label="Upload study materials"
                />

                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-6 text-lg focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
                  disabled={isLoading}
                >
                  <Upload className="w-5 h-5 mr-2" aria-hidden="true" />
                  {isLoading ? "Processing..." : "Select Files"}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* Chat Messages */
          <div className="max-w-3xl mx-auto space-y-6 relative" role="log" aria-live="polite" aria-label="Chat messages">
            {/* Loading Overlay */}
            {isLoading && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-[#1a1a24] p-8 rounded-lg border border-purple-600/50 shadow-xl">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-white font-medium">Processing...</p>
                  </div>
                </div>
              </div>
            )}

            {messages.map((message) => {
              const isUser = message.role === 'user';
              const hasArabic = /[\u0600-\u06FF]/.test(message.content);

              // Normalize message content (extract from JSON if needed)
              const normalized = message.role === 'assistant'
                ? normalizeMessage(message.content)
                : { displayText: message.content, hasDebugData: false };

              return (
                <div
                  key={message.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
                >
                  {!isUser && (
                    <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center mr-3 flex-shrink-0">
                      <span className="text-white font-bold text-sm" aria-hidden="true">
                        AI
                      </span>
                    </div>
                  )}

                  <div
                    className={`
                      max-w-2xl px-4 py-3 rounded-2xl shadow-sm
                      ${isUser
                        ? 'bg-purple-600 text-white rounded-tr-none'
                        : 'bg-[#242432] text-gray-100 border border-white/10 rounded-tl-none'}
                    `}
                    style={{ direction: hasArabic ? 'rtl' : 'ltr' }}
                  >
                    {/* Message Content */}
                    {isUser ? (
                      <div className={`text-sm md:text-base leading-relaxed ${hasArabic ? 'font-arabic' : ''}`}>
                        {normalized.displayText}
                      </div>
                    ) : (
                      <>
                        <div className={`prose prose-invert prose-sm max-w-none ${hasArabic ? 'font-arabic' : ''}`} style={{ lineHeight: hasArabic ? '1.8' : '1.6' }}>
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {normalized.displayText}
                          </ReactMarkdown>
                        </div>

                        {/* Debug Details Section */}
                        {normalized.hasDebugData && (
                          <div className="mt-3 pt-3 border-t border-gray-700/50">
                            <button
                              onClick={() => toggleDebug(message.id)}
                              className="text-xs text-gray-400 hover:text-gray-300 flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded"
                            >
                              <ChevronDown
                                className={`w-3 h-3 transition-transform ${expandedDebug.has(message.id) ? 'rotate-180' : ''}`}
                              />
                              {expandedDebug.has(message.id) ? 'Hide Details' : 'Show Details'}
                            </button>
                            {expandedDebug.has(message.id) && (
                              <pre className="mt-2 p-2 bg-gray-900 rounded text-xs overflow-x-auto text-gray-300">
                                {formatDebugData(normalized.rawData)}
                              </pre>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* Action Bar (Timestamp/Audio Button) */}
                    <div className={`mt-2 flex items-center gap-3 ${isUser ? 'justify-start' : 'justify-end'} opacity-70`}>
                      <Button
                        onClick={() => onPlayAudio(message.id)}
                        size="sm"
                        className="h-7 bg-transparent hover:bg-white/10 text-xs border border-white/20"
                      >
                        <Speaker className="w-3 h-3 mr-1" />
                        Play
                      </Button>
                      <span className="text-[10px] uppercase tracking-widest">
                        {new Date(message.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center ml-3 flex-shrink-0">
                      <User className="w-5 h-5 text-gray-300" aria-hidden="true" />
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-gray-800 bg-[#0f0f17] p-6">
        <div className="max-w-3xl mx-auto">
          {isRecording ? (
            <VoiceRecorder
              onRecordingComplete={handleVoiceRecordingComplete}
              onCancel={() => setIsRecording(false)}
            />
          ) : (
            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Ask Fahim anything about your lesson..."
                  className="min-h-[100px] bg-[#1a1a24] border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500 resize-none pr-12"
                  aria-label="Message input"
                />

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-3 right-3 text-gray-400 hover:text-white focus-visible:ring-2 focus-visible:ring-purple-500"
                  aria-label="Attach file"
                >
                  <Upload className="w-5 h-5" />
                </Button>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <Button
                onClick={() => setIsRecording(true)}
                className="h-[100px] w-[100px] rounded-full bg-purple-600 hover:bg-purple-700 hover:scale-105 transition-transform flex flex-col items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
                aria-label="Start voice recording"
              >
                <Mic className="w-7 h-7 text-white" aria-hidden="true" />
                <span className="text-xs text-white font-medium">Voice</span>
              </Button>

              <Button
                onClick={handleSendText}
                disabled={!input.trim()}
                className="h-[100px] px-6 bg-purple-600 hover:bg-purple-700 hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
                aria-label="Send message"
              >
                <Send className="w-6 h-6 text-white" aria-hidden="true" />
              </Button>
            </div>
          )}

          <div className="mt-4 text-center text-xs text-gray-500">
            <p>
              Fahim is listening for "Hey Fahim" or click the microphone to start talking.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
