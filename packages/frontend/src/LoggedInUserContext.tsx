import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define the shape of the user context
interface UserContextType {
  username: string;
  setUsername: (username: string) => void;
}

// Create the context with default values
const LoggedInUserContext = createContext<UserContextType | undefined>(undefined);

// Create a provider component
export const LoggedInUserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [username, setUsername] = useState('Guest');

  return (
    <LoggedInUserContext.Provider value={{ username, setUsername }}>
      {children}
    </LoggedInUserContext.Provider>
  );
};

// Create a custom hook to use the LoggedInUserContext
export const useLoggedInUser = () => {
  const context = useContext(LoggedInUserContext);
  if (!context) {
    throw new Error('useLoggedInUser must be used within a LoggedInUserProvider');
  }
  return context;
};
