import { X, ZoomIn, Eye, BookOpen } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";

interface BookVisualizationProps {
  imageData: string | null;
  onClose: () => void;
}

export function BookVisualization({ imageData, onClose }: BookVisualizationProps) {
  return (
    <aside
      className="w-96 bg-[#0f0f17] border-l border-gray-800 flex flex-col"
      role="complementary"
      aria-label="Book visualization panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <div>
          <h2 className="text-lg font-bold text-white">Book Visualization</h2>
          <p className="text-xs text-gray-400 mt-1">
            {imageData ? "Viewing page content" : "Waiting for content selection..."}
          </p>
        </div>

        <Button
          onClick={onClose}
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-white focus:ring-2 focus:ring-purple-500"
          aria-label="Close book visualization panel"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Content Area */}
      <ScrollArea className="flex-1 p-4">
        {imageData ? (
          /* Display Image */
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-lg border border-gray-700 bg-gray-900/50 p-2">
              <img
                src={imageData}
                alt="Book page visualization"
                className="w-full h-auto max-h-[800px] object-contain rounded-md transition-transform duration-300 hover:scale-105 cursor-pointer"
                style={{
                  minHeight: '400px'
                }}
              />
            </div>
            <p className="text-xs text-gray-500 text-center italic">
              Hover over the image to zoom
            </p>
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="bg-purple-900/20 p-8 rounded-full mb-6">
              <BookOpen className="w-16 h-16 text-purple-400" aria-hidden="true" />
            </div>

            <h3 className="text-xl font-bold text-white mb-3">No Page Loaded</h3>
            <p className="text-sm text-gray-400 max-w-xs mb-8">
              Ask Fahim to show a specific page, diagram, or section from your curriculum.
            </p>

            {/* Loading Animation */}
            <div className="space-y-3 w-full">
              <div className="h-2 bg-purple-600/30 rounded-full animate-pulse"></div>
              <div className="h-2 bg-purple-600/20 rounded-full animate-pulse delay-75"></div>
              <div className="h-2 bg-purple-600/10 rounded-full animate-pulse delay-150"></div>
            </div>

            <p className="text-xs text-gray-500 mt-8 italic">
              "I'm currently scanning the relevant pages of your textbook to find the specific
              diagram..."
            </p>
          </div>
        )}
      </ScrollArea>

      {/* Control Buttons */}
      <div className="p-4 border-t border-gray-800 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="border-gray-700 text-gray-300 hover:bg-gray-800 focus:ring-2 focus:ring-purple-500 flex items-center justify-center gap-2"
            aria-label="Zoom in on page"
            disabled={!imageData}
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
            <span className="text-sm">Zoom</span>
          </Button>

          <Button
            variant="outline"
            className="border-gray-700 text-gray-300 hover:bg-gray-800 focus:ring-2 focus:ring-purple-500 flex items-center justify-center gap-2"
            aria-label="OCR text recognition"
            disabled={!imageData}
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span className="text-sm">OCR</span>
          </Button>
        </div>

        <Button
          className="w-full bg-purple-600 hover:bg-purple-700 text-white focus:ring-2 focus:ring-purple-500"
          aria-label="Browse library"
        >
          <BookOpen className="w-4 h-4 mr-2" aria-hidden="true" />
          Browse My Library
        </Button>
      </div>

      {/* Status Footer */}
      <div className="px-4 py-3 border-t border-gray-800 bg-[#0a0a0f]">
        <div className="text-xs text-right text-gray-500">
          <p>Session: 12:45 PM</p>
          <p className="mt-1">Accessibility: High</p>
        </div>
      </div>
    </aside>
  );
}
