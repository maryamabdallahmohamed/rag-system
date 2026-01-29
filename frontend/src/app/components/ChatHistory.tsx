import { MessageSquare, Clock, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import type { ChatSession } from "@/app/pages/Dashboard";
import { useEffect, useRef } from "react";

interface ChatHistoryProps {
  sessions: ChatSession[];
  currentSession: string | null;
  onSessionSelect: (sessionId: string) => void;
  onNewSession: () => void;
  width: number;
  isCollapsed: boolean;
  onResize: (newWidth: number) => void;
  onToggleCollapse: () => void;
}

export function ChatHistory({
  sessions,
  currentSession,
  onSessionSelect,
  onNewSession,
  width,
  isCollapsed,
  onResize,
  onToggleCollapse
}: ChatHistoryProps) {
  const activeSessionRef = useRef<HTMLButtonElement>(null);

  // Scroll active session into view
  useEffect(() => {
    if (activeSessionRef.current) {
      activeSessionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentSession]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isCollapsed) return;

    const startX = e.pageX;
    const startWidth = width;

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.pageX - startX;
      const newWidth = Math.min(420, Math.max(220, startWidth + delta));
      onResize(newWidth);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const actualWidth = isCollapsed ? 72 : width;

  return (
    <aside
      className="bg-[#0f0f17] border-r border-gray-800 flex flex-col relative transition-all duration-200 ease-in-out"
      aria-label="Chat history sidebar"
      style={{ width: `${actualWidth}px`, minWidth: `${actualWidth}px` }}
    >
      {/* Fahim Logo Header */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          {!isCollapsed && (
            <>
              <img
                src="/fahim.jpeg"
                alt="Fahim"
                className="w-10 h-10 rounded-full"
              />
              <div>
                <h2 className="text-lg font-bold text-white">Fahim</h2>
                <p className="text-xs text-gray-400">Educational AI</p>
              </div>
            </>
          )}
          {isCollapsed && (
            <img
              src="/fahim.jpeg"
              alt="Fahim"
              className="w-10 h-10 rounded-full mx-auto"
            />
          )}
        </div>

        {/* Collapse/Expand Button */}
        <Button
          onClick={onToggleCollapse}
          variant="ghost"
          size="icon"
          className="absolute top-4 right-2 text-gray-400 hover:text-white hover:bg-gray-800 focus:ring-2 focus:ring-purple-500 z-10"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          )}
        </Button>
      </div>

      {/* New Session Button */}
      <div className="p-3 border-b border-gray-800">
        <Button
          onClick={onNewSession}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center gap-2 focus:ring-2 focus:ring-purple-500"
          aria-label="Start new study session"
          title={isCollapsed ? "New Study Session" : undefined}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          {!isCollapsed && "New Study Session"}
        </Button>
      </div>

      {/* Sessions List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1" role="list" aria-label="Chat sessions">
          {sessions.map((session) => (
            <button
              key={session.id}
              ref={currentSession === session.id ? activeSessionRef : null}
              onClick={() => onSessionSelect(session.id)}
              className={`w-full text-left p-3 rounded-lg transition-colors group focus:outline-none focus:ring-2 focus:ring-purple-500 ${currentSession === session.id
                  ? "bg-purple-900/30 border border-purple-600"
                  : "hover:bg-gray-800/50 border border-transparent"
                }`}
              aria-label={`Session: ${session.title}, ${session.timestamp}`}
              aria-current={currentSession === session.id ? "true" : undefined}
              role="listitem"
              title={isCollapsed ? session.title : undefined}
            >
              <div className="flex items-start gap-2">
                <MessageSquare
                  className={`w-4 h-4 mt-1 flex-shrink-0 ${currentSession === session.id ? "text-purple-400" : "text-gray-500"
                    }`}
                  aria-hidden="true"
                />
                {!isCollapsed && (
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
                )}
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>

      {/* System Status Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" aria-hidden="true"></div>
            <span className="text-gray-400">AI Assistant Online</span>
          </div>
        </div>
      )}

      {/* Resize Handle */}
      {!isCollapsed && (
        <div
          className="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-purple-600 transition-colors group"
          onMouseDown={handleMouseDown}
          aria-hidden="true"
        >
          <div className="absolute inset-y-0 -right-1 w-3" />
        </div>
      )}
    </aside>
  );
}
