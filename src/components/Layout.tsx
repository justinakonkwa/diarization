import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mic, Globe, Info, Mail, Menu, X, Github } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Navbar */}
            <nav className="glass-panel" style={{
                position: 'sticky',
                top: 0,
                zIndex: 100,
                borderRadius: 0,
                borderLeft: 'none',
                borderRight: 'none',
                borderTop: 'none',
                padding: '1rem 0'
            }}>
                <div className="container" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem' }}>
                    {/* Logo */}
                    <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 0 15px var(--primary-glow)'
                        }}>
                            <Mic color="white" size={24} />
                        </div>
                        <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white', letterSpacing: '-0.02em' }}>Naara<span style={{ color: 'var(--primary)' }}>studio</span></span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="desktop-menu" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                        <NavLink to="/" icon={<Globe size={18} />} text="Accueil" active={isActive('/')} />
                        <NavLink to="/studio" icon={<Mic size={18} />} text="Studio" active={isActive('/studio')} />
                        <NavLink to="/pricing" icon={<Info size={18} />} text="Tarifs" active={isActive('/pricing')} />
                        <NavLink to="/about" icon={<Info size={18} />} text="À propos" active={isActive('/about')} />
                        <Link to="/studio" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
                            Essayer Gratuitement
                        </Link>
                    </div>

                    {/* Mobile Toggle */}
                    <button
                        className="mobile-toggle"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'none' }}
                    >
                        {isMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="glass-panel" style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        borderRadius: 0,
                        padding: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem',
                        borderTop: '1px solid var(--glass-border)'
                    }}>
                        <MobileNavLink to="/" text="Accueil" onClick={() => setIsMenuOpen(false)} />
                        <MobileNavLink to="/studio" text="Studio" onClick={() => setIsMenuOpen(false)} />
                        <MobileNavLink to="/pricing" text="Tarifs" onClick={() => setIsMenuOpen(false)} />
                        <MobileNavLink to="/about" text="À propos" onClick={() => setIsMenuOpen(false)} />
                    </div>
                )}
            </nav>

            {/* Main Content */}
            <main style={{ flex: 1 }}>
                {children}
            </main>

            {/* Footer */}
            <footer style={{
                background: 'rgba(0,0,0,0.3)',
                padding: '4rem 0 2rem',
                borderTop: '1px solid var(--glass-border)',
                marginTop: 'auto'
            }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', marginBottom: '3rem' }}>
                        <div>
                            <h3 style={{ marginBottom: '1rem', color: 'white' }}>Naarastudio</h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                                La plateforme de traduction et de diarisation la plus avancée, propulsée par l'intelligence artificielle de Google Gemini.
                            </p>
                        </div>
                        <div>
                            <h4 style={{ color: 'white', marginBottom: '1rem' }}>Produit</h4>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <li><Link to="/studio" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Diarisation Audio</Link></li>
                                <li><Link to="/studio" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Traduction Live</Link></li>
                                <li><Link to="/studio" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Analyse Vidéo</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 style={{ color: 'white', marginBottom: '1rem' }}>Entreprise</h4>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <li><Link to="/about" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>À propos</Link></li>
                                <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Carrières</a></li>
                                <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Contact</a></li>
                            </ul>
                        </div>
                    </div>
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>© 2025 Naarastudio AI. Tous droits réservés.</p>
                        <div style={{ display: 'flex', gap: '1.5rem' }}>
                            <Github size={20} color="var(--text-muted)" style={{ cursor: 'pointer' }} />
                            <Globe size={20} color="var(--text-muted)" style={{ cursor: 'pointer' }} />
                            <Mail size={20} color="var(--text-muted)" style={{ cursor: 'pointer' }} />
                        </div>
                    </div>
                </div>
            </footer>

            <style>{`
        @media (max-width: 768px) {
          .desktop-menu { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}</style>
        </div>
    );
};

const NavLink = ({ to, icon, text, active }: any) => (
    <Link to={to} style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        textDecoration: 'none',
        color: active ? 'var(--primary)' : 'var(--text-muted)',
        fontWeight: 500,
        transition: 'color 0.2s'
    }}>
        {icon}
        {text}
    </Link>
);

const MobileNavLink = ({ to, text, onClick }: any) => (
    <Link to={to} onClick={onClick} style={{
        textDecoration: 'none',
        color: 'white',
        padding: '0.75rem',
        borderRadius: '8px',
        background: 'rgba(255,255,255,0.05)'
    }}>
        {text}
    </Link>
);
