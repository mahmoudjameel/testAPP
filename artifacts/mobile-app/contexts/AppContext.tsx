import React, { createContext, useContext, useState, useCallback } from "react";

interface AppContextType {
  unreadNotifications: number;
  unreadMessages: number;
  setUnreadNotifications: (count: number) => void;
  setUnreadMessages: (count: number) => void;
  activeRoomId: string | null;
  setActiveRoomId: (id: string | null) => void;
}

const AppContext = createContext<AppContextType>({
  unreadNotifications: 0,
  unreadMessages: 0,
  setUnreadNotifications: () => {},
  setUnreadMessages: () => {},
  activeRoomId: null,
  setActiveRoomId: () => {},
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  return (
    <AppContext.Provider value={{
      unreadNotifications, setUnreadNotifications,
      unreadMessages, setUnreadMessages,
      activeRoomId, setActiveRoomId,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
