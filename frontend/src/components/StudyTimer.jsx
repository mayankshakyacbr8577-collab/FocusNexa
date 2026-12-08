import { useState, useEffect, useRef } from 'react';

const RING_SIZE = 220;
const RING_STROKE = 10;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const StudyTimer = ({ onComplete, initialDuration = 60 }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(initialDuration * 60);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef(null);

  const totalSeconds = initialDuration * 60;
  const progress = totalSeconds > 0 ? Math.min(elapsed / totalSeconds, 1) : 0;
  const isFocusMode = isRunning && !isPaused;

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
        setTimeLeft((prev) => Math.max(0, prev - 1));
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isPaused]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(true);
  };

  const handleResume = () => {
    setIsPaused(false);
  };

  const handleStop = () => {
    setIsRunning(false);
    setIsPaused(false);
    if (onComplete) {
      onComplete(elapsed);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsPaused(false);
    setTimeLeft(initialDuration * 60);
    setElapsed(0);
  };

  return (
    <div className={`study-timer ${isFocusMode ? 'focus-mode' : ''}`}>
      <div className="timer-display">
        <div className="timer-ring-wrap">
          <svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} aria-hidden="true">
            <circle
              className="timer-ring-track"
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              strokeWidth={RING_STROKE}
            />
            <circle
              className="timer-ring-progress"
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              strokeWidth={RING_STROKE}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - progress)}
            />
          </svg>
          <div className="timer-ring-center">
            <div className="timer-value tnum">{formatTime(elapsed)}</div>
            {timeLeft > 0 && (
              <div className="timer-remaining tnum">
                {formatTime(timeLeft)} left
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="timer-controls">
        {!isRunning ? (
          <button className="btn btn-primary btn-lg" onClick={handleStart}>
            Start Session
          </button>
        ) : (
          <>
            {!isPaused ? (
              <button className="btn btn-warning btn-lg" onClick={handlePause}>
                Pause
              </button>
            ) : (
              <button className="btn btn-success btn-lg" onClick={handleResume}>
                Resume
              </button>
            )}
            <button className="btn btn-danger btn-lg" onClick={handleStop}>
              Stop & Complete
            </button>
          </>
        )}
        <button className="btn btn-secondary btn-lg" onClick={handleReset}>
          Reset
        </button>
      </div>
    </div>
  );
};

export default StudyTimer;
