import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { OktaAuth, AuthState, toRelativeUrl } from '@okta/okta-auth-js';
import { getOktaConfig, isOktaConfigured } from '@/lib/okta-config';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  isConfigured: boolean;
  user: {
    name?: string;
    email?: string;
  } | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

let oktaAuthInstance: OktaAuth | null = null;

function getOktaAuth(): OktaAuth | null {
  if (oktaAuthInstance) return oktaAuthInstance;
  
  const config = getOktaConfig();
  if (!config) return null;

  oktaAuthInstance = new OktaAuth({
    issuer: config.issuer,
    clientId: config.clientId,
    redirectUri: config.redirectUri,
    scopes: config.scopes,
    pkce: true,
    tokenManager: {
      storage: 'localStorage',
    },
  });

  return oktaAuthInstance;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const isConfigured = isOktaConfigured();
  const oktaAuth = getOktaAuth();

  // Check authentication state on mount
  useEffect(() => {
    if (!oktaAuth) {
      setIsLoading(false);
      return;
    }

    const checkAuth = async () => {
      try {
        // Handle callback if we're on the callback route
        if (window.location.pathname === '/login/callback') {
          await oktaAuth.handleLoginRedirect();
          // Remove the callback params from URL
          const originalUri = toRelativeUrl(
            oktaAuth.getOriginalUri() || '/dashboard',
            window.location.origin
          );
          window.location.replace(originalUri);
          return;
        }

        // Check if user is authenticated
        const authState = await oktaAuth.authStateManager.getAuthState();
        
        if (authState?.isAuthenticated) {
          setIsAuthenticated(true);
          const userInfo = await oktaAuth.getUser();
          setUser({
            name: userInfo.name as string,
            email: userInfo.email as string,
          });
        } else {
          // Try to restore from tokens
          const tokens = await oktaAuth.tokenManager.getTokens();
          if (tokens.accessToken && tokens.idToken) {
            setIsAuthenticated(true);
            const userInfo = await oktaAuth.getUser();
            setUser({
              name: userInfo.name as string,
              email: userInfo.email as string,
            });
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        setError('Authentication check failed');
      } finally {
        setIsLoading(false);
      }
    };

    // Subscribe to auth state changes
    oktaAuth.authStateManager.subscribe((authState: AuthState) => {
      setIsAuthenticated(authState.isAuthenticated ?? false);
      if (!authState.isAuthenticated) {
        setUser(null);
      }
    });

    oktaAuth.start();
    checkAuth();

    return () => {
      oktaAuth.authStateManager.unsubscribe();
    };
  }, [oktaAuth]);

  const login = useCallback(async () => {
    if (!oktaAuth) {
      setError('SSO configuration is not set. Contact your administrator.');
      return;
    }

    try {
      setError(null);
      oktaAuth.setOriginalUri('/dashboard');
      await oktaAuth.signInWithRedirect();
    } catch (err) {
      console.error('Login failed:', err);
      setError('Failed to initiate sign in. Please try again.');
    }
  }, [oktaAuth]);

  const logout = useCallback(async () => {
    if (!oktaAuth) return;

    try {
      await oktaAuth.signOut({
        postLogoutRedirectUri: window.location.origin,
      });
      setIsAuthenticated(false);
      setUser(null);
    } catch (err) {
      console.error('Logout failed:', err);
      // Clear local state anyway
      await oktaAuth.tokenManager.clear();
      setIsAuthenticated(false);
      setUser(null);
      window.location.replace('/');
    }
  }, [oktaAuth]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        isConfigured,
        user,
        login,
        logout,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
