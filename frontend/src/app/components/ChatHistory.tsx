import { MessageSquare, Clock, Plus } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import type { ChatSession } from "@/app/pages/Dashboard";

interface ChatHistoryProps {
  sessions: ChatSession[];
  currentSession: string | null;
  onSessionSelect: (sessionId: string) => void;
}

export function ChatHistory({ sessions, currentSession, onSessionSelect }: ChatHistoryProps) {
  return (
    <aside className="w-64 bg-[#0f0f17] border-r border-gray-800 flex flex-col" aria-label="Chat history sidebar">
      {/* Fahim Logo Header */}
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

      {/* Recent Conversations Header */}
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Recent Conversations
        </h2>
        <p className="text-xs text-gray-500">Your learning journey history</p>
      </div>

      {/* New Session Button */}
      <div className="p-3 border-b border-gray-800">
        <Button
          className="w-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center gap-2 focus:ring-2 focus:ring-purple-500"
          aria-label="Start new study session"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Study Session
        </Button>
      </div>

      {/* Sessions List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1" role="list" aria-label="Chat sessions">
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSessionSelect(session.id)}
              className={`w-full text-left p-3 rounded-lg transition-colors group focus:outline-none focus:ring-2 focus:ring-purple-500 ${currentSession === session.id
                  ? "bg-purple-900/30 border border-purple-600"
                  : "hover:bg-gray-800/50 border border-transparent"
                }`}
              aria-label={`Session: ${session.title}, ${session.timestamp}`}
              aria-current={currentSession === session.id ? "true" : undefined}
              role="listitem"
            >
              <div className="flex items-start gap-2">
                <MessageSquare
                  className={`w-4 h-4 mt-1 flex-shrink-0 ${currentSession === session.id ? "text-purple-400" : "text-gray-500"
                    }`}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium truncate ${currentSession === session.id ? "text-white" : "text-gray-300"
                      }`}
                  >
                    {session.title}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3 text-gray-500" aria-hidden="true" />
                    <span className="text-xs text-gray-500">{session.timestamp}</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>

      {/* System Status Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" aria-hidden="true"></div>
          <span className="text-gray-400">AI Assistant Online</span>
        </div>
        <div className="flex items-center gap-2 text-xs mt-2">
          <div className="w-2 h-2 bg-purple-500 rounded-full" aria-hidden="true"></div>
          <span className="text-gray-400">Audio Engine Ready (Purple Theme)</span>
        </div>
      </div>
    </aside>
  );
}
