import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '@/lib/firebase';
import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword,
    signInWithPopup,
    signOut,
    sendPasswordResetEmail,
    onAuthStateChanged,
    User as FirebaseUser
} from 'firebase/auth';

interface User {
    name: string;
    email: string;
    company?: string;
    industry?: string;
    avatarUrl?: string;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    signup: (email: string, password: string, userData: Partial<User>) => Promise<void>;
    logout: () => Promise<void>;
    resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);

    const generateAvatar = (email: string) => {
        // Create MD5 hash for Gravatar
        const trimmedEmail = email.toLowerCase().trim();
        // Use a simple hash or fallback to UI Avatars which works with email
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(email)}&background=d4af37&color=110c0a&size=200`;
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            if (firebaseUser) {
                const savedUser = localStorage.getItem('queulift_user');
                if (savedUser) {
                    const parsed = JSON.parse(savedUser);
                    // Update avatar if user has photoURL from Google
                    if (firebaseUser.photoURL && parsed.avatarUrl !== firebaseUser.photoURL) {
                        const updatedUser = { ...parsed, avatarUrl: firebaseUser.photoURL };
                        setUser(updatedUser);
                        localStorage.setItem('queulift_user', JSON.stringify(updatedUser));
                    } else {
                        setUser(parsed);
                    }
                } else {
                    const name = firebaseUser.displayName || firebaseUser.email?.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ') || 'User';
                    const newUser = {
                        name,
                        email: firebaseUser.email || '',
                        company: 'QueuLift Demo Corp',
                        // Prioritize Google photo, then use UI Avatars
                        avatarUrl: firebaseUser.photoURL || generateAvatar(name)
                    };
                    setUser(newUser);
                    localStorage.setItem('queulift_user', JSON.stringify(newUser));
                }
            } else {
                setUser(null);
                localStorage.removeItem('queulift_user');
            }
        });
        return unsubscribe;
    }, []);

    const login = async (email: string, password: string) => {
        await signInWithEmailAndPassword(auth, email, password);
    };

    const loginWithGoogle = async () => {
        await signInWithPopup(auth, googleProvider);
    };

    const signup = async (email: string, password: string, userData: Partial<User>) => {
        await createUserWithEmailAndPassword(auth, email, password);
        const newUser = {
            name: userData.name || email.split('@')[0],
            email,
            company: userData.company || 'QueuLift Demo Corp',
            industry: userData.industry,
            avatarUrl: userData.avatarUrl || generateAvatar(email)
        };
        setUser(newUser);
        localStorage.setItem('queulift_user', JSON.stringify(newUser));
    };

    const logout = async () => {
        await signOut(auth);
    };

    const resetPassword = async (email: string) => {
        await sendPasswordResetEmail(auth, email);
    };

    return (
        <AuthContext.Provider value={{ user, login, loginWithGoogle, signup, logout, resetPassword }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
