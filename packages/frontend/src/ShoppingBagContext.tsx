import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ShoppingBagItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface ShoppingBagContextType {
  items: ShoppingBagItem[];
  addItem: (item: ShoppingBagItem) => void;
  removeItem: (id: string) => void;
}

const ShoppingBagContext = createContext<ShoppingBagContextType | undefined>(undefined);

export const ShoppingBagProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ShoppingBagItem[]>([]);

  const addItem = (item: ShoppingBagItem) => {
    setItems((prevItems) => [...prevItems, item]);
  };

  const removeItem = (id: string) => {
    setItems((prevItems) => prevItems.filter(item => item.id !== id));
  };

  return (
    <ShoppingBagContext.Provider value={{ items, addItem, removeItem }}>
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
