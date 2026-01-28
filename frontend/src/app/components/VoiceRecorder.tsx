import { useState, useEffect, useRef } from "react";
import { Mic, Square } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { motion } from "motion/react";

interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  onCancel: () => void;
}

export function VoiceRecorder({ onRecordingComplete, onCancel }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waveformBars] = useState(Array.from({ length: 15 }, (_, i) => i));

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    startRecording();
    return () => {
      stopRecording();
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Use webm format for compatibility
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        setIsRecording(false);

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      setError("Could not access microphone. Please grant permission.");
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  const handleFinish = () => {
    if (audioBlob) {
      onRecordingComplete(audioBlob);
    }
  };

  const handleStop = () => {
    stopRecording();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (error) {
    return (
      <div className="bg-[#1a1a24] border border-red-600 rounded-2xl p-8">
        <div className="text-center">
          <div className="bg-red-600/20 p-6 rounded-full inline-flex mb-4">
            <Mic className="w-12 h-12 text-red-400" aria-hidden="true" />
          </div>
          <h3 className="text-xl font-bold text-red-400 mb-2">Microphone Error</h3>
          <p className="text-sm text-gray-400 mb-6">{error}</p>
          <Button
            onClick={onCancel}
            className="bg-gray-700 hover:bg-gray-600 text-white"
          >
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1a1a24] border border-purple-600 rounded-2xl p-8">
      <div className="text-center mb-8">
        <motion.div
          className="inline-flex items-center justify-center mb-4"
          animate={{ scale: isRecording ? [1, 1.1, 1] : 1 }}
          transition={{ repeat: isRecording ? Infinity : 0, duration: 1.5 }}
        >
          <div className={`p-6 rounded-full ${isRecording ? 'bg-purple-600' : 'bg-gray-600'}`}>
            <Mic className="w-12 h-12 text-white" aria-hidden="true" />
          </div>
        </motion.div>

        <h3 className="text-xl font-bold text-purple-400 mb-2 uppercase">
          {isRecording ? "FAHIM IS LISTENING..." : "Recording Complete"}
        </h3>
        <p className="text-sm text-gray-400">
          {isRecording
            ? "Speak now or click Stop to finish."
            : "Your voice has been captured successfully"}
        </p>

        {/* Recording Timer */}
        <div className="mt-4 text-2xl font-mono text-white">
          {formatTime(recordingTime)}
        </div>
      </div>

      {/* Waveform Visualization */}
      <div className="flex items-end justify-center gap-1 h-32 mb-8" aria-label="Audio waveform visualization">
        {waveformBars.map((bar) => (
          <motion.div
            key={bar}
            className="w-3 bg-purple-500 rounded-full"
            animate={{
              height: isRecording
                ? [
                  `${20 + Math.random() * 60}%`,
                  `${20 + Math.random() * 80}%`,
                  `${20 + Math.random() * 60}%`,
                ]
                : "20%",
            }}
            transition={{
              repeat: isRecording ? Infinity : 0,
              duration: 0.5 + Math.random() * 0.5,
              ease: "easeInOut",
            }}
            aria-hidden="true"
          />
        ))}
      </div>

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

        {isRecording ? (
          <Button
            onClick={handleStop}
            className="bg-red-600 hover:bg-red-700 text-white focus:ring-2 focus:ring-red-500"
          >
            <Square className="w-4 h-4 mr-2" aria-hidden="true" />
            Stop Recording
          </Button>
        ) : (
          <Button
            onClick={handleFinish}
            disabled={!audioBlob}
            className="bg-purple-600 hover:bg-purple-700 text-white focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
          >
            Send Recording
          </Button>
        )}
      </div>

      <p className="text-center text-xs text-gray-500 mt-6">
        Audio interaction is active. Fahim is ready to listen.
      </p>
    </div>
  );
}
