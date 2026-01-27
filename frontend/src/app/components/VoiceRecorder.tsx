import { useState, useEffect } from "react";
import { Mic, Square } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { motion } from "motion/react";

interface VoiceRecorderProps {
  onRecordingComplete: (transcript: string) => void;
  onCancel: () => void;
}

export function VoiceRecorder({ onRecordingComplete, onCancel }: VoiceRecorderProps) {
  const [isListening, setIsListening] = useState(true);
  const [transcript, setTranscript] = useState("");
  const [waveformBars] = useState(Array.from({ length: 15 }, (_, i) => i));

  useEffect(() => {
    // Simulate listening state
    const timer = setTimeout(() => {
      setIsListening(false);
      setTranscript("This is a simulated voice transcript");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleFinish = () => {
    if (transcript) {
      onRecordingComplete(transcript);
    }
  };

  return (
    <div className="bg-[#1a1a24] border border-purple-600 rounded-2xl p-8">
      <div className="text-center mb-8">
        <motion.div
          className="inline-flex items-center justify-center mb-4"
          animate={{ scale: isListening ? [1, 1.1, 1] : 1 }}
          transition={{ repeat: isListening ? Infinity : 0, duration: 1.5 }}
        >
          <div className="bg-purple-600 p-6 rounded-full">
            <Mic className="w-12 h-12 text-white" aria-hidden="true" />
          </div>
        </motion.div>

        <h3 className="text-xl font-bold text-purple-400 mb-2 uppercase">
          {isListening ? "FAHIM IS LISTENING..." : "Processing..."}
        </h3>
        <p className="text-sm text-gray-400">
          {isListening
            ? "Speak now or tap the wave to finish."
            : "Your voice has been captured successfully"}
        </p>
      </div>

      {/* Waveform Visualization */}
      <div className="flex items-end justify-center gap-1 h-32 mb-8" aria-label="Audio waveform visualization">
        {waveformBars.map((bar) => (
          <motion.div
            key={bar}
            className="w-3 bg-purple-500 rounded-full"
            animate={{
              height: isListening
                ? [
                    `${20 + Math.random() * 60}%`,
                    `${20 + Math.random() * 80}%`,
                    `${20 + Math.random() * 60}%`,
                  ]
                : "20%",
            }}
            transition={{
              repeat: isListening ? Infinity : 0,
              duration: 0.5 + Math.random() * 0.5,
              ease: "easeInOut",
            }}
            aria-hidden="true"
          />
        ))}
      </div>

      {/* Transcript Preview */}
      {transcript && (
        <div className="bg-[#0a0a0f] border border-gray-700 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-400 mb-1">Transcript:</p>
          <p className="text-white">{transcript}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 justify-center">
        <Button
          onClick={onCancel}
          variant="outline"
          className="border-gray-700 text-gray-300 hover:bg-gray-800 focus:ring-2 focus:ring-purple-500"
        >
          <Square className="w-4 h-4 mr-2" aria-hidden="true" />
          Cancel
        </Button>

        {transcript && (
          <Button
            onClick={handleFinish}
            className="bg-purple-600 hover:bg-purple-700 text-white focus:ring-2 focus:ring-purple-500"
          >
            Send Message
          </Button>
        )}
      </div>

      <p className="text-center text-xs text-gray-500 mt-6">
        Audio interaction is active. Fahim is ready to listen.
      </p>
    </div>
  );
}
