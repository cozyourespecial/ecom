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
  setItems: (items: ShoppingBagItem[]) => void;
  addItem: (item: ShoppingBagItem) => void;
  removeItem: (id: string) => void;
}

const ShoppingBagContext = createContext<ShoppingBagContextType | undefined>(undefined);

export const ShoppingBagProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItemsState] = useState<ShoppingBagItem[]>(() => {
    // Initialize items from local storage
    const storedItems = localStorage.getItem('shoppingBagItems');
    return storedItems ? JSON.parse(storedItems) : [];
  });

  const [bagId, setBagIdState] = useState<string | null>(() => {
    // Initialize bagId from local storage
    return localStorage.getItem('bagId');
  });

  const setBagId = (id: string) => {
    console.error('Set bagId:', id);
    setBagIdState(id);
    localStorage.setItem('bagId', id); // Persist bagId to local storage
  };

  const setItems = (newItems: ShoppingBagItem[]) => {
    setItemsState(newItems);
    localStorage.setItem('shoppingBagItems', JSON.stringify(newItems)); // Persist items to local storage
  };

  const addItem = (item: ShoppingBagItem) => {
    setItemsState((prevItems) => [...prevItems, item]);
  };

  const removeItem = (id: string) => {
    setItemsState((prevItems) => prevItems.filter(item => item.id !== id));
  };

  return (
    <ShoppingBagContext.Provider value={{ items, bagId, setBagId, setItems, addItem, removeItem }}>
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
