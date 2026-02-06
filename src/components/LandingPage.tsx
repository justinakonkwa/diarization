import React from 'react';
import { Link } from 'react-router-dom';
import { Mic, Zap, Video, ArrowRight } from 'lucide-react';

export const LandingPage = () => {
    return (
        <div style={{ overflow: 'hidden' }}>
            {/* Hero Section */}
            <section style={{
                position: 'relative',
                padding: '8rem 0',
                textAlign: 'center',
                background: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.15) 0%, transparent 50%)'
            }}>
                <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="fade-in">
                        <span style={{
                            display: 'inline-block',
                            padding: '0.5rem 1rem',
                            borderRadius: '50px',
                            background: 'rgba(59, 130, 246, 0.1)',
                            border: '1px solid rgba(59, 130, 246, 0.3)',
                            color: 'var(--primary)',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                            marginBottom: '1.5rem'
                        }}>
                            ✨ Nouvelle Génération d'IA Vocale
                        </span>
                        <h1 style={{ fontSize: '4rem', lineHeight: 1.1, marginBottom: '1.5rem' }}>
                            Transformez vos conversations <br />
                            <span style={{
                                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>en données exploitables</span>
                        </h1>
                        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '700px', margin: '0 auto 2.5rem' }}>
                            Diarisation précise, traduction en temps réel et analyse vidéo.
                            Le tout propulsé par la puissance de Google Gemini.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <Link to="/pricing" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
                                Voir les Tarifs <ArrowRight size={20} />
                            </Link>
                            <Link to="/studio" className="btn" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
                                Essayer Gratuitement
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Background Elements */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '100%',
                    height: '100%',
                    background: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.03\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                    zIndex: 0
                }} />
            </section>

            {/* Features Grid */}
            <section style={{ padding: '6rem 0' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Tout ce dont vous avez besoin</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Une suite complète d'outils pour l'audio et la vidéo.</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                        <FeatureCard
                            icon={<Mic size={32} color="var(--primary)" />}
                            title="Diarisation Intelligente"
                            description="Identifiez automatiquement qui parle. Notre IA distingue jusqu'à 5 interlocuteurs avec une précision incroyable."
                        />
                        <FeatureCard
                            icon={<Zap size={32} color="var(--warning)" />}
                            title="Traduction Instantanée"
                            description="Brisez les barrières linguistiques. Traduisez vos conversations en temps réel avec une latence ultra-faible."
                        />
                        <FeatureCard
                            icon={<Video size={32} color="var(--danger)" />}
                            title="Analyse Vidéo"
                            description="Importez n'importe quelle vidéo ou lien YouTube. Obtenez une transcription complète et traduite en quelques secondes."
                        />
                    </div>
                </div>
            </section>

            {/* Social Proof / Trust */}
            <section className="glass-panel" style={{ margin: '4rem auto', maxWidth: '1000px', padding: '4rem', textAlign: 'center' }}>
                <h3 style={{ marginBottom: '2rem' }}>Ils nous font confiance</h3>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '4rem', flexWrap: 'wrap', opacity: 0.6 }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>ACME Corp</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>GlobalTech</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>FutureAI</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>MediaSoft</span>
                </div>
            </section>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }: any) => (
    <div className="glass-panel" style={{ padding: '2rem', transition: 'transform 0.3s ease' }}>
        <div style={{ marginBottom: '1.5rem', background: 'rgba(255,255,255,0.05)', width: 'fit-content', padding: '1rem', borderRadius: '16px' }}>
            {icon}
        </div>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{description}</p>
    </div>
);
