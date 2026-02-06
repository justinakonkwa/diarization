import React from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Check, X } from 'lucide-react';

// Initialize Stripe (Replace with your public key)
const stripePromise = loadStripe('pk_test_TYooMQauvdEDq54NiTphI7jx');

const plans = [
    {
        name: 'Découverte',
        price: '0€',
        period: '/mois',
        description: 'Pour tester la puissance de Naarastudio.',
        features: [
            '10 minutes de diarisation / mois',
            'Traduction en temps réel (limité)',
            'Export TXT uniquement',
            'Support communautaire'
        ],
        notIncluded: [
            'Analyse vidéo illimitée',
            'Rapports PDF professionnels',
            'Support prioritaire'
        ],
        buttonText: 'Commencer Gratuitement',
        highlight: false,
    },
    {
        name: 'Pro',
        price: '29€',
        period: '/mois',
        description: 'Pour les professionnels et créateurs.',
        features: [
            'Diarisation illimitée',
            'Traduction Live illimitée',
            'Analyse Vidéo (YouTube & Fichiers)',
            'Exports PDF & SRT',
            'Support prioritaire 24/7'
        ],
        notIncluded: [],
        buttonText: 'Passer au Pro',
        highlight: true,
        priceId: 'price_1234567890' // Example Stripe Price ID
    },
    {
        name: 'Entreprise',
        price: 'Sur Devis',
        period: '',
        description: 'Pour les grandes équipes et API.',
        features: [
            'Tout du plan Pro',
            'Accès API dédié',
            'Déploiement sur serveur privé',
            'Formation personnalisée',
            'SLA garanti'
        ],
        notIncluded: [],
        buttonText: 'Contacter les ventes',
        highlight: false,
    }
];

export const PricingPage = () => {

    const handleSubscribe = async (planName: string) => {
        if (planName === 'Découverte') {
            alert("Vous êtes déjà sur le plan gratuit !");
            return;
        }

        if (planName === 'Entreprise') {
            window.location.href = 'mailto:sales@naarastudio.ai';
            return;
        }

        // Logic for Stripe Checkout
        // In a real app, you would call your backend to create a session
        alert(`Redirection vers Stripe pour le plan ${planName}... (Simulation)`);

        /* 
        // Real implementation example:
        const stripe = await stripePromise;
        const response = await fetch('/api/create-checkout-session', { method: 'POST', body: JSON.stringify({ priceId: ... }) });
        const session = await response.json();
        await stripe?.redirectToCheckout({ sessionId: session.id });
        */
    };

    return (
        <div className="container" style={{ padding: '6rem 2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Des tarifs simples et transparents</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Choisissez le plan qui correspond à vos besoins.</p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '2rem',
                maxWidth: '1200px',
                margin: '0 auto'
            }}>
                {plans.map((plan, index) => (
                    <div key={index} className="glass-panel" style={{
                        padding: '2.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative',
                        border: plan.highlight ? '1px solid var(--primary)' : '1px solid var(--glass-border)',
                        boxShadow: plan.highlight ? '0 0 30px rgba(59, 130, 246, 0.15)' : 'var(--glass-shadow)'
                    }}>
                        {plan.highlight && (
                            <div style={{
                                position: 'absolute',
                                top: '-12px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                background: 'var(--primary)',
                                color: 'white',
                                padding: '0.25rem 1rem',
                                borderRadius: '20px',
                                fontSize: '0.8rem',
                                fontWeight: 600
                            }}>
                                LE PLUS POPULAIRE
                            </div>
                        )}

                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{plan.name}</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>{plan.description}</p>

                        <div style={{ marginBottom: '2rem' }}>
                            <span style={{ fontSize: '3rem', fontWeight: 700 }}>{plan.price}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{plan.period}</span>
                        </div>

                        <button
                            onClick={() => handleSubscribe(plan.name)}
                            className={`btn ${plan.highlight ? 'btn-primary' : ''}`}
                            style={{
                                width: '100%',
                                marginBottom: '2rem',
                                background: plan.highlight ? undefined : 'rgba(255,255,255,0.05)'
                            }}
                        >
                            {plan.buttonText}
                        </button>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {plan.features.map((feature, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', padding: '2px' }}>
                                        <Check size={14} color="var(--success)" />
                                    </div>
                                    <span style={{ fontSize: '0.95rem' }}>{feature}</span>
                                </div>
                            ))}
                            {plan.notIncluded.map((feature, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', opacity: 0.5 }}>
                                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', borderRadius: '50%', padding: '2px' }}>
                                        <X size={14} color="var(--danger)" />
                                    </div>
                                    <span style={{ fontSize: '0.95rem' }}>{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
