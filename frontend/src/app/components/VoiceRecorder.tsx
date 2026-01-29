import { useState, useEffect, useRef } from "react";
import { Mic, Square } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { motion } from "motion/react";

interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  onCancel: () => void;
}

export function VoiceRecorder({
  onRecordingComplete,
  onCancel,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [waveformBars] = useState(Array.from({ length: 12 }, (_, i) => i));

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    startRecording();
    return () => {
      stopRecording();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";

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
        setIsRecording(false);

        stream.getTracks().forEach((track) => track.stop());

        // ✅ AUTO-SEND RECORDING
        onRecordingComplete(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error(err);
      setError("Could not access microphone. Please grant permission.");
    }
  };

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (error) {
    return (
      <div className="bg-[#1a1a24] border border-red-600 rounded-xl p-6">
        <p className="text-sm text-red-400 text-center mb-4">{error}</p>
        <Button onClick={onCancel} className="w-full">
          Close
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-[#1a1a24] border border-purple-600 rounded-xl p-4 max-w-md mx-auto">
      <div className="text-center mb-4">
        <motion.div
          className="inline-flex items-center justify-center mb-2"
          animate={{ scale: isRecording ? [1, 1.08, 1] : 1 }}
          transition={{ repeat: Infinity, duration: 1.4 }}
        >
          <div className="p-3 rounded-full bg-purple-600">
            <Mic className="w-6 h-6 text-white" />
          </div>
        </motion.div>

        <h3 className="text-sm font-semibold text-purple-400 uppercase">
          Fahim is listening
        </h3>

        <div className="mt-1 text-base font-mono text-white">
          {formatTime(recordingTime)}
        </div>
      </div>

      {/* Waveform */}
      <div className="flex items-end justify-center gap-1 h-16 mb-4">
        {waveformBars.map((bar) => (
          <motion.div
            key={bar}
            className="w-2 bg-purple-500 rounded-full"
            animate={{
              height: [
                `${25 + Math.random() * 50}%`,
                `${25 + Math.random() * 70}%`,
                `${25 + Math.random() * 50}%`,
              ],
            }}
            transition={{
              repeat: Infinity,
              duration: 0.6 + Math.random() * 0.4,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Controls */}
      <Button
        onClick={stopRecording}
        className="w-full bg-red-600 hover:bg-red-700"
      >
        <Square className="w-4 h-4 mr-2" />
        Stop
      </Button>
    </div>
  );
}
