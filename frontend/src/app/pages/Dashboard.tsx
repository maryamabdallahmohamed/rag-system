import { useState, useEffect, useRef } from "react";
import { ChatHistory } from "@/app/components/ChatHistory";
import { ChatArea } from "@/app/components/ChatArea";
import { BookVisualization } from "@/app/components/BookVisualization";
import * as api from "@/app/services/api";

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
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showBookVisualization, setShowBookVisualization] = useState(false);
  const [bookImageData, setBookImageData] = useState<string | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);


  // Initialize: Load all sessions and auto-select most recent
  useEffect(() => {
    initializeApp();
  }, []);

  // Load messages when session changes
  useEffect(() => {
    if (currentSession) {
      loadChatHistory(currentSession);
    }
  }, [currentSession]);

  const initializeApp = async () => {
    try {
      // First, load all existing sessions
      const history = await api.getAllChatHistory(50, 0);

      if (history.items.length === 0) {
        // No sessions exist, create a new one
        await createNewSession();
      } else {
        // Group by session_id and create session objects
        const sessionMap = new Map<string, ChatSession>();

        history.items.forEach(item => {
          const sessionId = item.session_id || "default";

          if (!sessionMap.has(sessionId)) {
            sessionMap.set(sessionId, {
              id: sessionId,
              title: item.user_query.substring(0, 30) + "...",
              timestamp: new Date(item.created_at).toLocaleString(),
              messages: [],
            });
          }
        });

        const loadedSessions = Array.from(sessionMap.values());
        setSessions(loadedSessions);

        // Auto-select the most recent session (first in the list)
        if (loadedSessions.length > 0) {
          setCurrentSession(loadedSessions[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to initialize app:", error);
      // Fallback: create a new session
      await createNewSession();
    }
  };

  const createNewSession = async () => {
    try {
      const session = await api.createSession({
        title: "New Chat",
        created_at: new Date().toISOString(),
      });
      setCurrentSession(session.session_id);

      // Add to sessions list
      const newSession: ChatSession = {
        id: session.session_id,
        title: "New Chat",
        timestamp: "Just now",
        messages: [],
      };

      setSessions(prev => [newSession, ...prev]);
    } catch (error) {
      console.error("Failed to create session:", error);
    }
  };

  const loadAllSessions = async () => {
    try {
      const history = await api.getAllChatHistory(50, 0);

      // Group by session_id and create session objects
      const sessionMap = new Map<string, ChatSession>();

      history.items.forEach(item => {
        const sessionId = item.session_id || "default";

        if (!sessionMap.has(sessionId)) {
          sessionMap.set(sessionId, {
            id: sessionId,
            title: item.user_query.substring(0, 30) + "...",
            timestamp: new Date(item.created_at).toLocaleString(),
            messages: [],
          });
        }
      });

      setSessions(Array.from(sessionMap.values()));
    } catch (error) {
      console.error("Failed to load sessions:", error);
    }
  };

  const loadChatHistory = async (sessionId: string) => {
    try {
      setUploadLoading(true);
      const history = await api.getChatHistory(sessionId, 100, 0);

      const loadedMessages: Message[] = history.items.map(item => [
        {
          id: `${item.id}-user`,
          role: "user" as const,
          content: item.user_query,
          timestamp: new Date(item.created_at),
        },
        {
          id: `${item.id}-assistant`,
          role: "assistant" as const,
          content: item.ai_response,
          timestamp: new Date(item.created_at),
        },
      ]).flat();

      setMessages(loadedMessages);
    } catch (error) {
      console.error("Failed to load chat history:", error);
      setMessages([]);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleSessionSelect = (sessionId: string) => {
    setCurrentSession(sessionId);
  };

  const handleNewSession = async () => {
    setMessages([]); // Clear current messages
    await createNewSession();
  };

  // Helper function to parse AI response and extract clean text
  const parseAIResponse = (response: api.AssistantResponse): string => {
    console.log("[parseAIResponse] Full response:", JSON.stringify(response, null, 2));

    // Backend returns: { message, route, result, service }
    // result can be:
    //   - For queries: { route: "...", result: { content: "markdown" } }
    //   - For actions: { status, action, image, page_number, ... }

    let content = "";

    // Priority 1: Check result.result.content (nested from dispatch_query)
    if (response.result?.result?.content) {
      console.log("[parseAIResponse] Using result.result.content:", response.result.result.content);
      content = response.result.result.content;
    }
    // Priority 2: Check result.content (direct content field)
    else if (response.result?.content) {
      console.log("[parseAIResponse] Using result.content:", response.result.content);
      content = response.result.content;
    }
    // Priority 3: Check if result is a string (legacy format)
    else if (typeof response.result === 'string') {
      console.log("[parseAIResponse] Using result as direct string:", response.result);
      content = response.result;
    }
    // Priority 4: Check message field (fallback)
    else if (response.message) {
      console.log("[parseAIResponse] Using message:", response.message);
      content = response.message;
    }
    // Priority 5: Check for action response (has status but no content)
    else if (response.result && typeof response.result === 'object') {
      const resultObj = response.result as any;

      // If it's an unknown action, show helpful message
      if (resultObj.status === 'unknown_action') {
        console.log("[parseAIResponse] Unknown action detected");
        return "I didn't understand that command. Try: 'next section', 'summarize', or ask a question about the document.";
      }

      // If it's an action response (has status/action but no content), return empty
      if (resultObj.status || resultObj.action) {
        console.log("[parseAIResponse] Action response detected, no text content");
        return "";
      }

      // Otherwise try to extract from other fields
      if (resultObj.answer) {
        content = resultObj.answer;
      } else if (resultObj.user_message) {
        content = resultObj.user_message;
      } else if (resultObj.text) {
        content = resultObj.text;
      } else {
        // Last resort: stringify the result
        content = JSON.stringify(resultObj, null, 2);
      }
    }

    // If content looks like Python dict (starts with {'content': ...})
    if (content && content.trim().startsWith("{'content':")) {
      try {
        // Handle Python-style single quotes
        const jsonStr = content.replace(/'/g, '"');
        const parsed = JSON.parse(jsonStr);

        console.log("[parseAIResponse] Parsed Python dict:", parsed);

        if (parsed.content) {
          content = parsed.content;
        }
      } catch (e) {
        console.log("[parseAIResponse] Python dict parsing failed");
      }
    }

    console.log("[parseAIResponse] Final content:", content);
    return content;
  };

  const handleSendMessage = async (content: string, isVoice: boolean, audioBlob?: Blob) => {
    console.log("[handleSendMessage] Sending:", { content, isVoice, hasAudio: !!audioBlob });
    // Add user message immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: isVoice ? "🎤 Audio message" : content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessageLoading(true);

    try {
      // Call assistant API
      const response = await api.sendMessage(
        currentSession,
        isVoice ? undefined : content,
        audioBlob
      );

      // Parse and extract clean text from response
      const aiContent = parseAIResponse(response);
      console.log("[handleSendMessage] Parsed AI content:", aiContent);

      // Check if this is an action response (navigation, etc.)
      const isActionResponse = api.hasImage(response) ||
        response.route?.action_type ||
        response.result?.action;

      console.log("[handleSendMessage] Is action response:", isActionResponse);

      // Only add AI message if it's NOT just an action
      if (!isActionResponse && aiContent) {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: aiContent,
          timestamp: new Date(),
        };

        console.log("[handleSendMessage] Adding AI message:", aiMessage);
        setMessages((prev) => [...prev, aiMessage]);
      } else if (isActionResponse) {
        console.log("[handleSendMessage] Skipping AI message for action response");
      }

      // Check for image in response and trigger visualization
      if (api.hasImage(response)) {
        const imageData = api.extractImage(response);
        console.log("[handleSendMessage] Image data extracted:", imageData ? "Yes" : "No");
        if (imageData) {
          setBookImageData(imageData);
          setShowBookVisualization(true);
        }
      }

      // DO NOT auto-play TTS - only play when user clicks "Play Audio" button

    } catch (error) {
      console.error("Failed to send message:", error);

      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setMessageLoading(false);
    }
  };

  const handlePlayAudio = async (messageId: string, text?: string) => {
    try {
      // Find message content if not provided
      const messageContent = text || messages.find(m => m.id === messageId)?.content;

      if (!messageContent) {
        console.error("No message content found for TTS");
        return;
      }

      // Get audio URL from TTS API
      const audioUrl = await api.textToSpeech(messageContent);

      // Play audio
      if (audioRef.current) {
        audioRef.current.pause();
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.play().catch(err => {
        console.error("Failed to play audio:", err);
      });

      // Clean up blob URL after playing
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
      };

    } catch (error) {
      console.error("Failed to play audio:", error);
    }
  };

  const handleTriggerVisualization = () => {
    setShowBookVisualization(true);
  };

  const handleFileUpload = async (files: File[]) => {
    if (files.length === 0) return;

    setUploadLoading(true);

    try {
      for (const file of files) {
        await api.uploadDocument(file, currentSession || undefined);
      }

      // Add system message
      const uploadMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: `✓ Uploaded ${files.length} file(s). You can now ask questions about them.`,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, uploadMessage]);
    } catch (error) {
      console.error("Failed to upload files:", error);

      const errorMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: "Failed to upload files. Please try again.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setUploadLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#0a0a0f] flex overflow-hidden">
      {/* Left Sidebar - Chat History */}
      <ChatHistory
        sessions={sessions}
        currentSession={currentSession}
        onSessionSelect={handleSessionSelect}
        onNewSession={handleNewSession}
      />

      {/* Center - Main Chat Area */}
      <ChatArea
        messages={messages}
        onSendMessage={handleSendMessage}
        onPlayAudio={handlePlayAudio}
        onTriggerVisualization={handleTriggerVisualization}
        onFileUpload={handleFileUpload}
        isLoading={uploadLoading}
        sessionId={currentSession}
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