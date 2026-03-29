import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface User {
  id: string;
  displayName: string;
  gender: string;
  birthdate?: string;
  country?: string;
  bio?: string;
  photos: string[];
  interests: string[];
  isVerified: boolean;
  isOnline: boolean;
  vipLevel: string;
  coins: number;
  pearls: number;
  diamonds: number;
  level: number;
  role: string;
  agencyId?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (userData: User, token?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  login: async () => {},
  logout: async () => {},
  updateUser: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("@auth_user");
        const storedToken = await AsyncStorage.getItem("@auth_token");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        }
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    };
    loadAuth();
  }, []);

  const login = useCallback(async (userData: User, authToken?: string) => {
    setUser(userData);
    setToken(authToken || null);
    await AsyncStorage.setItem("@auth_user", JSON.stringify(userData));
    if (authToken) await AsyncStorage.setItem("@auth_token", authToken);
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    setToken(null);
    await AsyncStorage.multiRemove(["@auth_user", "@auth_token"]);
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAuthenticated: !!user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
