import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ShoppingBagItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface ShoppingBagContextType {
  items: ShoppingBagItem[];
  bagId: string | null;
  setBagId: (id: string) => void;
  addItem: (item: ShoppingBagItem) => void;
  removeItem: (id: string) => void;
}

const ShoppingBagContext = createContext<ShoppingBagContextType | undefined>(undefined);

export const ShoppingBagProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ShoppingBagItem[]>([]);
  const [bagId, setBagIdState] = useState<string | null>(() => {
    // Initialize bagId from local storage
    return localStorage.getItem('bagId');
  });

  const setBagId = (id: string) => {
    console.error('Set bagId:', id);
    setBagIdState(id);
    localStorage.setItem('bagId', id); // Persist bagId to local storage
  };

  const addItem = (item: ShoppingBagItem) => {
    setItems((prevItems) => [...prevItems, item]);
  };

  const removeItem = (id: string) => {
    setItems((prevItems) => prevItems.filter(item => item.id !== id));
  };

  return (
    <ShoppingBagContext.Provider value={{ items, bagId, setBagId, addItem, removeItem }}>
      {children}
    </ShoppingBagContext.Provider>
  );
};

export const useShoppingBag = () => {
  const context = useContext(ShoppingBagContext);
  if (!context) {
    throw new Error('useShoppingBag must be used within a ShoppingBagProvider');
  }
  return context;
};
