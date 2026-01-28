import { useState, useRef } from "react";
import { Settings, Bell, User, Upload, FileUp, Mic, Send, Volume2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Textarea } from "@/app/components/ui/textarea";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { VoiceRecorder } from "@/app/components/VoiceRecorder";
import type { Message } from "@/app/pages/Dashboard";

interface ChatAreaProps {
  messages: Message[];
  onSendMessage: (content: string, isVoice: boolean, audioBlob?: Blob) => void;
  onPlayAudio: (messageId: string) => void;
  onTriggerVisualization: () => void;
  onFileUpload: (files: File[]) => void;
  isLoading: boolean;
  sessionId: string | null;
}

export function ChatArea({ messages, onSendMessage, onPlayAudio, onTriggerVisualization, onFileUpload, isLoading, sessionId }: ChatAreaProps) {
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const hasUploadedDocuments = uploadedFiles.length > 0;

  return (
    <main className="flex-1 flex flex-col" aria-label="Main chat area">
      {/* Top Navigation Bar */}
      <header className="bg-[#0f0f17] border-b border-gray-800 px-6 py-4" role="banner">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Fahim Logo */}
            <img
              src="/fahim.jpeg"
              alt="Fahim AI"
              className="w-12 h-12 rounded-full"
            />
            <div>
              <h1 className="text-2xl font-bold text-white">
                <span className="text-purple-400">Fahim</span> AI Assistant
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                Your educational companion - Ready to help you learn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-green-900/20 border border-green-600/30 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" aria-hidden="true"></div>
              <span className="text-sm text-green-400">System Ready</span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white focus:ring-2 focus:ring-purple-500"
              aria-label="Settings"
            >
              <Settings className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white focus:ring-2 focus:ring-purple-500"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white focus:ring-2 focus:ring-purple-500"
              aria-label="User profile"
            >
              <User className="w-5 h-5" />
            </Button>
          </div>
        </div>
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <img
              src="/fahim.jpeg"
              alt="Fahim"
              className="w-10 h-10 rounded-full"
            />
            <div>
              <h2 className="text-lg font-bold text-white">Fahim</h2>
              <p className="text-xs text-gray-400">Educational AI</p>
            </div>
          </div>
        </div>
      </header>

      {/* Chat Messages or Upload Zone */}
      <ScrollArea className="flex-1 p-6">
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
                  Drag and drop PDF, Word documents, or images of your textbooks. Fahim will convert
                  them to audio and explain the content.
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
                  className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-6 text-lg focus:ring-2 focus:ring-purple-500"
                >
                  <Upload className="w-5 h-5 mr-2" aria-hidden="true" />
                  Select Files
                </Button>

                <div className="mt-8 grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                  <div className="bg-[#1a1a24] p-4 rounded-lg border border-purple-600/30">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="bg-purple-600/20 p-2 rounded">
                        <Mic className="w-4 h-4 text-purple-400" aria-hidden="true" />
                      </div>
                      <h3 className="font-semibold text-white text-sm">SHORTCUT</h3>
                    </div>
                    <p className="text-xs text-gray-400">
                      Press <kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">Alt + V</kbd> to
                      start voice
                    </p>
                  </div>

                  <div className="bg-[#1a1a24] p-4 rounded-lg border border-purple-600/30">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="bg-purple-600/20 p-2 rounded">
                        <Volume2 className="w-4 h-4 text-purple-400" aria-hidden="true" />
                      </div>
                      <h3 className="font-semibold text-white text-sm">ACCESSIBILITY</h3>
                    </div>
                    <p className="text-xs text-gray-400">
                      Fahim will speak your responses by default
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Chat Messages */
          <div className="max-w-4xl mx-auto space-y-6" role="log" aria-live="polite" aria-label="Chat messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "assistant" && (
                  <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center mr-3 flex-shrink-0">
                    <span className="text-white font-bold" aria-hidden="true">
                      AI
                    </span>
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl p-5 ${message.role === "user"
                    ? "bg-purple-600 text-white"
                    : "bg-[#1a1a24] text-gray-200 border border-gray-800"
                    }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <p className="text-sm font-semibold">
                      {message.role === "user" ? "Student" : "Fahim AI"}
                    </p>
                    <span className="text-xs opacity-70">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>

                  <p className="leading-relaxed">{message.content}</p>

                  {message.role === "assistant" && (
                    <div className="mt-4 pt-4 border-t border-gray-700">
                      <Button
                        onClick={() => onPlayAudio(message.id)}
                        className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2 focus:ring-2 focus:ring-purple-500"
                        aria-label="Play audio response"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                        <span>Play Audio</span>
                      </Button>
                    </div>
                  )}
                </div>

                {message.role === "user" && (
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center ml-3 flex-shrink-0">
                    <User className="w-5 h-5 text-gray-300" aria-hidden="true" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-gray-800 bg-[#0f0f17] p-6">
        <div className="max-w-4xl mx-auto">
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
                  className="min-h-[120px] bg-[#1a1a24] border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500 resize-none pr-12"
                  aria-label="Message input"
                />

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-3 right-3 text-gray-400 hover:text-white focus:ring-2 focus:ring-purple-500"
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
                className="h-[120px] w-[120px] rounded-full bg-purple-600 hover:bg-purple-700 flex flex-col items-center justify-center gap-2 focus:ring-2 focus:ring-purple-500"
                aria-label="Start voice recording"
              >
                <Mic className="w-8 h-8 text-white" aria-hidden="true" />
                <span className="text-xs text-white">Voice</span>
              </Button>

              <Button
                onClick={handleSendText}
                disabled={!input.trim()}
                className="h-[120px] px-8 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed focus:ring-2 focus:ring-purple-500"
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
