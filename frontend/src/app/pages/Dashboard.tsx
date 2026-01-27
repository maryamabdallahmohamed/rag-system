import { useState } from "react";
import { ChatHistory } from "@/app/components/ChatHistory";
import { ChatArea } from "@/app/components/ChatArea";
import { BookVisualization } from "@/app/components/BookVisualization";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  timestamp: string;
  messages: Message[];
}

export function Dashboard() {
  const [sessions] = useState<ChatSession[]>([
    {
      id: "1",
      title: "Egyptian History Ch.4",
      timestamp: "10 mins ago",
      messages: [],
    },
    {
      id: "2",
      title: "Biology Lab Summary",
      timestamp: "Yesterday",
      messages: [],
    },
    {
      id: "3",
      title: "Arabic Poetry Analysis",
      timestamp: "2 days ago",
      messages: [],
    },
  ]);

  const [currentSession, setCurrentSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showBookVisualization, setShowBookVisualization] = useState(false);
  const [bookImageData, setBookImageData] = useState<string | null>(null);

  const handleSessionSelect = (sessionId: string) => {
    setCurrentSession(sessionId);
    const session = sessions.find((s) => s.id === sessionId);
    if (session) {
      setMessages(session.messages);
    }
  };

  const handleSendMessage = (content: string, isVoice: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, newMessage]);

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `I've received your ${isVoice ? "voice" : "text"} input: "${content}". I'm here to help you with your studies. Would you like me to explain this topic in detail or provide a visual representation?`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    }, 1000);
  };

  const handlePlayAudio = (messageId: string) => {
    // This would trigger TTS API
    console.log("Playing audio for message:", messageId);
  };

  const handleTriggerVisualization = () => {
    setShowBookVisualization(true);
    // This would load actual base64 image data from API
    setBookImageData(null);
  };

  return (
    <div className="h-screen bg-[#0a0a0f] flex overflow-hidden">
      {/* Left Sidebar - Chat History */}
      <ChatHistory
        sessions={sessions}
        currentSession={currentSession}
        onSessionSelect={handleSessionSelect}
      />

      {/* Center - Main Chat Area */}
      <ChatArea
        messages={messages}
        onSendMessage={handleSendMessage}
        onPlayAudio={handlePlayAudio}
        onTriggerVisualization={handleTriggerVisualization}
      />

      {/* Right Panel - Book Visualization */}
      {showBookVisualization && (
        <BookVisualization
          imageData={bookImageData}
          onClose={() => setShowBookVisualization(false)}
        />
      )}
    </div>
  );
}
