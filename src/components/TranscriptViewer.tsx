import React, { useEffect, useRef } from 'react';
import { DiarizedTurn, LiveTurn } from '../types';

interface TranscriptViewerProps {
    transcript: DiarizedTurn[];
    liveTurns: LiveTurn[];
    currentLiveTurn: LiveTurn | null;
    isVideo?: boolean;
}

const SPEAKER_COLORS = ['#3b82f6', '#10b981', '#ef4444', '#f97316', '#8b5cf6'];

const getSpeakerColor = (speaker: string) => {
    // Simple hash to pick a color
    let hash = 0;
    for (let i = 0; i < speaker.length; i++) {
        hash = speaker.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % SPEAKER_COLORS.length;
    return SPEAKER_COLORS[index];
};

export const TranscriptViewer: React.FC<TranscriptViewerProps> = ({
    transcript,
    liveTurns,
    currentLiveTurn,
    isVideo = false
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (containerRef.current) {
            containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
    }, [transcript, liveTurns, currentLiveTurn]);

    const hasContent = transcript.length > 0 || liveTurns.length > 0 || currentLiveTurn;

    if (!hasContent) {
        return (
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p className="subtitle">La transcription apparaîtra ici...</p>
            </div>
        );
    }

    return (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', maxHeight: '600px' }}>
            <div
                ref={containerRef}
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem'
                }}
            >
                {/* Diarized / Video Transcript */}
                {transcript.map((turn, index) => (
                    <div key={index} className="fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <div
                            style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                color: getSpeakerColor(turn.speaker),
                                marginBottom: '0.25rem',
                                marginLeft: '0.5rem'
                            }}
                        >
                            {turn.speaker}
                        </div>
                        <div
                            style={{
                                background: 'rgba(255, 255, 255, 0.05)',
                                padding: '0.75rem 1rem',
                                borderRadius: '4px 16px 16px 16px',
                                borderLeft: `3px solid ${getSpeakerColor(turn.speaker)}`,
                                color: 'var(--text-main)',
                                lineHeight: 1.5
                            }}
                        >
                            {turn.text}
                        </div>
                    </div>
                ))}

                {/* Live Transcript */}
                {liveTurns.map((turn, index) => (
                    <div key={`live-${index}`} className="fade-in" style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Original</div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '8px', color: '#cbd5e1' }}>{turn.original}</div>
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>Traduction</div>
                                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.5rem', borderRadius: '8px', color: '#fff' }}>{turn.translated}</div>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Current Live Turn (Streaming) */}
                {currentLiveTurn && (
                    <div className="fade-in" style={{ marginBottom: '1rem', opacity: 0.8 }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Original (en cours...)</div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '8px', color: '#cbd5e1', fontStyle: 'italic' }}>{currentLiveTurn.original}</div>
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>Traduction (en cours...)</div>
                                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.5rem', borderRadius: '8px', color: '#fff', fontStyle: 'italic' }}>{currentLiveTurn.translated}</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
