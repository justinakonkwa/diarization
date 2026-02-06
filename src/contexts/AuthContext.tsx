import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
    id: string;
    email: string;
    plan: 'free' | 'pro' | 'enterprise';
    usageMinutes: number;
    maxMinutes: number;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
    canUseFeature: (feature: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        // Check for existing session
        const savedUser = localStorage.getItem('naarastudio_user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
    }, []);

    const login = async (email: string, password: string) => {
        // Simulation - In production, call your backend
        const mockUser: User = {
            id: '1',
            email,
            plan: 'free',
            usageMinutes: 5,
            maxMinutes: 10
        };
        setUser(mockUser);
        localStorage.setItem('naarastudio_user', JSON.stringify(mockUser));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('naarastudio_user');
    };

    const canUseFeature = (feature: string): boolean => {
        if (!user) return false;

        // Feature gates based on plan
        const featureGates: Record<string, string[]> = {
            'diarization': ['free', 'pro', 'enterprise'],
            'live_translation': ['pro', 'enterprise'],
            'video_analysis': ['pro', 'enterprise'],
            'pdf_export': ['pro', 'enterprise'],
            'unlimited': ['enterprise']
        };

        return featureGates[feature]?.includes(user.plan) ?? false;
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            isAuthenticated: !!user,
            canUseFeature
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
