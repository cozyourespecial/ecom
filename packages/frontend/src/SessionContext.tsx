import React, { createContext, useContext, useState, useEffect } from 'react';
import { useConfig } from './ConfigContext';

interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  authProvider?: 'email' | 'google' | 'microsoft';
  isGuest: boolean;
}

interface SessionContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: Error | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (credential: any) => Promise<void>;
  loginWithMicrosoft: (response: any) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { config } = useConfig();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const isAuthenticated = user !== null && !user.isGuest;

  const createGuestSession = async () => {
    if (!config) throw new Error('Configuration not loaded');

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${config.apiGatewayUrl}/auth/guest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to create guest session');
      }

      const { sessionId, user: guestUser, expiresAt } = await response.json();
      localStorage.setItem('sessionToken', sessionId);
      setUser({ ...guestUser, isGuest: true });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to create guest session'));
    } finally {
      setIsLoading(false);
    }
  };

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      if (!config) return;

      try {
        const token = localStorage.getItem('sessionToken');
        if (!token) {
          await createGuestSession();
          return;
        }

        const response = await fetch(`${config.apiGatewayUrl}/auth/verify-session`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          localStorage.removeItem('sessionToken');
          await createGuestSession();
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to verify session'));
        localStorage.removeItem('sessionToken');
        await createGuestSession();
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, [config]);

  const login = async (email: string, password: string) => {
    if (!config) throw new Error('Configuration not loaded');

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${config.apiGatewayUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Invalid credentials');
      }

      const { user: userData, token } = await response.json();
      localStorage.setItem('sessionToken', token);
      setUser(userData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Login failed'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (credential: any) => {
    if (!config) throw new Error('Configuration not loaded');

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${config.apiGatewayUrl}/auth/login/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ credential }),
      });

      if (!response.ok) {
        throw new Error('Google authentication failed');
      }

      const { user: userData, token } = await response.json();
      localStorage.setItem('sessionToken', token);
      setUser(userData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Google login failed'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithMicrosoft = async (response: any) => {
    if (!config) throw new Error('Configuration not loaded');

    setIsLoading(true);
    setError(null);

    try {
      const msResponse = await fetch(`${config.apiGatewayUrl}/login/microsoft`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ response }),
      });

      if (!msResponse.ok) {
        throw new Error('Microsoft authentication failed');
      }

      const { user: userData, token } = await msResponse.json();
      localStorage.setItem('sessionToken', token);
      setUser(userData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Microsoft login failed'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    if (!config) throw new Error('Configuration not loaded');

    setIsLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('sessionToken');
      if (token) {
        await fetch(`${config.apiGatewayUrl}/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('sessionToken');
      setUser(null);
      setIsLoading(false);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!config) throw new Error('Configuration not loaded');
    if (!user) throw new Error('No user logged in');

    setIsLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('sessionToken');
      const response = await fetch(`${config.apiGatewayUrl}/update-user`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Failed to update user');
      }

      const updatedUser = await response.json();
      setUser(updatedUser);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Update failed'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SessionContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        error,
        login,
        loginWithGoogle,
        loginWithMicrosoft,
        logout,
        updateUser,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

// Optional: Create a higher-order component for protected routes
export const withAuth = (WrappedComponent: React.ComponentType) => {
  return function WithAuthComponent(props: any) {
    const { isAuthenticated, isLoading } = useSession();
    const navigate = useNavigate();

    useEffect(() => {
      if (!isLoading && !isAuthenticated) {
        navigate('/login');
      }
    }, [isLoading, isAuthenticated, navigate]);

    if (isLoading) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }

    return isAuthenticated ? <WrappedComponent {...props} /> : null;
  };
};
