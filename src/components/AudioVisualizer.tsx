import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
    stream: MediaStream | null;
    isRecording: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ stream, isRecording }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number>();
    const analyserRef = useRef<AnalyserNode | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

    useEffect(() => {
        if (!stream || !isRecording || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Setup Audio Context & Analyser
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }

        const audioCtx = audioContextRef.current;

        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);
        sourceRef.current = source;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            if (!isRecording) return;

            animationRef.current = requestAnimationFrame(draw);
            analyser.getByteFrequencyData(dataArray);

            const width = canvas.width;
            const height = canvas.height;

            ctx.clearRect(0, 0, width, height);

            // Style
            const barWidth = (width / bufferLength) * 2.5;
            let barHeight;
            let x = 0;

            // Gradient
            const gradient = ctx.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, '#3b82f6'); // Primary Blue
            gradient.addColorStop(1, '#8b5cf6'); // Secondary Purple

            for (let i = 0; i < bufferLength; i++) {
                barHeight = (dataArray[i] / 255) * height;

                // Draw rounded bars
                ctx.fillStyle = gradient;

                // Mirror effect for symmetry
                ctx.fillRect(width / 2 + x, height - barHeight, barWidth - 1, barHeight);
                ctx.fillRect(width / 2 - x, height - barHeight, barWidth - 1, barHeight);

                x += barWidth;
            }
        };

        draw();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
            if (sourceRef.current) {
                sourceRef.current.disconnect();
            }
            // Note: We generally don't close the AudioContext here if we want to reuse it, 
            // but for this component lifecycle it might be safer to just disconnect nodes.
        };
    }, [stream, isRecording]);

    // Handle cleanup when recording stops
    useEffect(() => {
        if (!isRecording && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        }
    }, [isRecording]);

    return (
        <div style={{
            width: '100%',
            height: '100px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: '1rem',
            opacity: isRecording ? 1 : 0.3,
            transition: 'opacity 0.3s ease'
        }}>
            <canvas
                ref={canvasRef}
                width={600}
                height={100}
                style={{ width: '100%', height: '100%' }}
            />
        </div>
    );
};
