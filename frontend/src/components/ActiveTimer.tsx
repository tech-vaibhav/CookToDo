import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, X, Volume2, BellRing, Minus, Plus } from "lucide-react";

interface ActiveTimerProps {
  durationMins: number;
  label: string;
  onClose: () => void;
}

export const ActiveTimer: React.FC<ActiveTimerProps> = ({
  durationMins,
  label,
  onClose,
}) => {
  const [timeLeft, setTimeLeft] = useState(durationMins * 60);
  const [isRunning, setIsRunning] = useState(true);
  const [isAlerting, setIsAlerting] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setTimeLeft(durationMins * 60);
    setIsRunning(true);
    setIsAlerting(false);
  }, [durationMins, label]);

  useEffect(() => {
    let interval: number | undefined;

    if (isRunning && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      setIsAlerting(true);
      playChime();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  // Synthetic chime using Web Audio API so it requires no external audio assets
  const playChime = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      
      // Play a triple-chime sequence
      const playTone = (time: number, freq: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time);
        
        gain.gain.setValueAtTime(0.3, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + duration - 0.05);
        
        osc.start(time);
        osc.stop(time + duration);
      };

      const now = ctx.currentTime;
      playTone(now, 587.33, 0.4); // D5
      playTone(now + 0.5, 659.25, 0.4); // E5
      playTone(now + 1.0, 880.00, 0.6); // A5
    } catch (e) {
      console.warn("Failed to play notification chime:", e);
    }
  };

  // Trigger continuous chime if alerting
  useEffect(() => {
    let alertInterval: number | undefined;
    if (isAlerting) {
      alertInterval = window.setInterval(() => {
        playChime();
      }, 2000);
    }
    return () => {
      if (alertInterval) clearInterval(alertInterval);
    };
  }, [isAlerting]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const percentLeft = (timeLeft / (durationMins * 60)) * 100;

  return (
    <div className={`fixed bottom-6 right-6 z-50 glass-panel p-5 w-72 shadow-2xl border-2 transition-all ${
      isAlerting 
        ? "border-red-500 shadow-red-500/20 animate-pulse bg-red-950/40" 
        : "border-indigo-500/40 shadow-indigo-500/10"
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {isAlerting ? (
            <BellRing className="w-5 h-5 text-red-400 animate-bounce" />
          ) : (
            <Volume2 className="w-5 h-5 text-indigo-400" />
          )}
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-300">
            {isAlerting ? "Cooking Done!" : "Active Kitchen Timer"}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-200 bg-transparent border-none p-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="text-center mb-4">
        <h4 className="text-sm font-medium text-gray-100 truncate mb-1" title={label}>
          {label}
        </h4>
        <div className="text-4xl font-mono font-bold text-white tracking-wider my-2">
          {formatTime(timeLeft)}
        </div>
        
        {/* Progress bar */}
        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mb-1">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isAlerting ? "bg-red-500" : "bg-gradient-to-r from-teal-400 to-indigo-500"
            }`}
            style={{ width: `${percentLeft}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setTimeLeft((prev) => Math.max(0, prev - 60))}
          disabled={timeLeft <= 0}
          title="Subtract 1 minute"
          className="btn-secondary p-2 rounded-full"
          style={{ padding: "6px" }}
        >
          <Minus className="w-4 h-4" />
        </button>

        {isAlerting ? (
          <button
            onClick={() => {
              setIsAlerting(false);
              setTimeLeft(durationMins * 60);
              setIsRunning(false);
            }}
            className="btn-primary text-xs"
            style={{ background: "#ef4444", boxShadow: "0 0 12px rgba(239, 68, 68, 0.4)" }}
          >
            Dismiss Alert
          </button>
        ) : (
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`btn-primary p-3 rounded-full ${isRunning ? "bg-amber-600 hover:shadow-amber-500/20" : ""}`}
            style={{ padding: "8px" }}
          >
            {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
        )}

        <button
          onClick={() => {
            setIsRunning(false);
            setTimeLeft(durationMins * 60);
            setIsAlerting(false);
          }}
          title="Reset timer"
          className="btn-secondary p-2 rounded-full"
          style={{ padding: "6px" }}
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={() => setTimeLeft((prev) => prev + 60)}
          title="Add 1 minute"
          className="btn-secondary p-2 rounded-full"
          style={{ padding: "6px" }}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
