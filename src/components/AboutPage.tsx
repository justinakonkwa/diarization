import React from 'react';

export const AboutPage = () => {
    return (
        <div className="container" style={{ padding: '6rem 2rem' }}>
            <div className="glass-panel" style={{ padding: '4rem', maxWidth: '800px', margin: '0 auto' }}>
                <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>À Propos de Naarastudio</h1>

                <div style={{ marginBottom: '3rem' }}>
                    <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                        Naarastudio est né d'une vision simple : rendre la communication universelle et accessible à tous, instantanément.
                    </p>
                    <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-muted)' }}>
                        En exploitant la puissance des derniers modèles d'IA de Google (Gemini 2.5 Flash), nous avons créé une plateforme capable de comprendre, transcrire et traduire la parole humaine avec une précision et une rapidité inégalées. Que ce soit pour des réunions d'affaires internationales, des conférences, ou simplement pour comprendre une vidéo dans une autre langue, Naarastudio est votre compagnon indispensable.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '4rem' }}>
                    <div>
                        <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Notre Mission</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Supprimer les barrières de la langue grâce à une technologie transparente et intuitive.</p>
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--secondary)', marginBottom: '1rem' }}>Notre Technologie</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Une architecture de pointe utilisant Web Audio API, AudioWorklets et les modèles multimodaux Gemini.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
