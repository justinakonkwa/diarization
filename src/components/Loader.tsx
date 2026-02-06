import React from 'react';

export const Loader: React.FC<{ size?: number }> = ({ size = 40 }) => {
    return (
        <div style={{
            width: `${size}px`,
            height: `${size}px`,
            border: '3px solid rgba(255, 255, 255, 0.1)',
            borderTop: '3px solid var(--primary)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite'
        }}>
            <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export const LoadingOverlay: React.FC<{ message?: string }> = ({ message = 'Chargement...' }) => {
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            zIndex: 9999
        }}>
            <Loader size={60} />
            <p style={{ color: 'white', fontSize: '1.1rem' }}>{message}</p>
        </div>
    );
};
