import { X, BookOpen } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { useState } from "react";
import { useTheme } from "@/app/contexts/ThemeContext";

interface BookVisualizationProps {
  imageData: string | null;
  onClose: () => void;
  width?: number;
}

export function BookVisualization({ imageData, onClose, width = 460 }: BookVisualizationProps) {
  const { theme } = useTheme();
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isZoomed, setIsZoomed] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleMouseEnter = () => {
    setIsZoomed(true);
  };

  const handleMouseLeave = () => {
    setIsZoomed(false);
  };

  return (
    <aside
      className={`border-l flex flex-col transition-all duration-200 ease-in-out ${theme === 'dark' ? 'bg-[#0f0f17] border-gray-800' : 'bg-white border-gray-200'
        }`}
      role="complementary"
      aria-label="Book visualization panel"
      style={{ width: `${width}px`, minWidth: `${width}px` }}
    >
      {/* Header */}
      <div className={`flex items-center justify-between p-4 border-b ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'}`}>
        <div>
          <h2 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Book Visualization</h2>
          <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            {imageData ? "Viewing page content" : "Waiting for content selection..."}
          </p>
        </div>

        <Button
          onClick={onClose}
          variant="ghost"
          size="icon"
          className={`focus:ring-2 focus:ring-purple-500 ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'
            }`}
          aria-label="Close book visualization panel"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Content Area */}
      <ScrollArea className="flex-1 p-6">
        {imageData ? (
          /* Display Image with Hover Zoom */
          <div className="space-y-4">
            <div
              className="relative overflow-hidden rounded-lg border border-gray-700 bg-gray-900/50 p-2 cursor-zoom-in"
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <img
                src={imageData}
                alt="Book page visualization"
                className="w-full h-auto max-h-[800px] object-contain rounded-md transition-transform duration-150 ease-out"
                style={{
                  minHeight: '400px',
                  transform: isZoomed ? 'scale(2)' : 'scale(1)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
              />
            </div>
            <p className="text-xs text-gray-500 text-center italic hidden md:block">
              Hover over the image to zoom
            </p>
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="bg-purple-900/20 p-8 rounded-full mb-6">
              <BookOpen className="w-16 h-16 text-purple-400" aria-hidden="true" />
            </div>

            <h3 className="text-xl font-bold text-white mb-3">No Page to Preview Yet</h3>
            <p className="text-sm text-gray-400 max-w-xs mb-6">
              Ask Fahim to show a specific page, diagram, or section from your curriculum.
            </p>

            <div className="space-y-2 w-full max-w-xs">
              <div className="h-2 bg-purple-600/30 rounded-full animate-pulse"></div>
              <div className="h-2 bg-purple-600/20 rounded-full animate-pulse delay-75"></div>
              <div className="h-2 bg-purple-600/10 rounded-full animate-pulse delay-150"></div>
            </div>

            <p className="text-xs text-gray-500 mt-8 italic max-w-xs">
              Try saying: "Show me page 5" or "Display the diagram about photosynthesis"
            </p>
          </div>
        )}
      </ScrollArea>

      {/* Status Footer */}
      <div className={`px-4 py-3 border-t ${theme === 'dark' ? 'border-gray-800 bg-[#0a0a0f]' : 'border-gray-200 bg-gray-50'}`}>
        <div className="text-xs text-center">
          <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>Educational Content Viewer</p>
        </div>
      </div>
    </aside>
  );
}
