import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  audioBuffer: AudioBuffer | null;
  isPlaying: boolean;
  onEnded: () => void;
}

export const Visualizer: React.FC<VisualizerProps> = ({ audioBuffer, isPlaying, onEnded }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationIdRef = useRef<number | null>(null);

  const stopAudio = () => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch (e) {
        // ignore
      }
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }
  };

  const drawIdle = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#475569'; 
    ctx.beginPath();
    const sliceWidth = canvas.width * 1.0 / 100;
    let x = 0;
    for(let i = 0; i < 100; i++) {
        const v = 0.5; // Center line
        const y = v * canvas.height;
        if(i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
    }
    ctx.stroke();
  };

  useEffect(() => {
    if (!isPlaying || !audioBuffer) {
      stopAudio();
      drawIdle();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize Audio Context if needed
    if (!audioContextRef.current) {
      // Fix: Cast window to any to access webkitAudioContext for broader browser support
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    const actx = audioContextRef.current;
    const analyser = actx.createAnalyser();
    analyser.fftSize = 2048;
    analyserRef.current = analyser;

    const source = actx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(analyser);
    analyser.connect(actx.destination);
    source.onended = onEnded;
    
    source.start(0);
    sourceRef.current = source;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationIdRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(dataArray);

      ctx.fillStyle = '#0f172a'; // Background
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#d4af37'; // Noble Gold
      ctx.beginPath();

      const sliceWidth = canvas.width * 1.0 / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = v * canvas.height / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    draw();

    return () => {
      stopAudio();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, audioBuffer]);

  // Initial draw
  useEffect(() => {
    drawIdle();
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      width={600} 
      height={150} 
      className="w-full h-32 bg-oxford-blue rounded-lg border border-slate-700 shadow-inner"
    />
  );
};