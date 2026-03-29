/**
 * FollowContext — manages follow/unfollow relationships.
 * Stores following list locally and syncs with API.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "@/lib/api";
import { useAuth } from "./AuthContext";

interface FollowContextType {
  following: Set<string>;        // IDs I follow
  followers: string[];           // IDs who follow me
  followingCount: number;
  followersCount: number;
  isFollowing: (userId: string) => boolean;
  toggleFollow: (userId: string) => Promise<void>;
  loadUserCounts: (userId: string) => Promise<{ followers: number; following: number }>;
}

const FollowContext = createContext<FollowContextType>({
  following: new Set(),
  followers: [],
  followingCount: 0,
  followersCount: 0,
  isFollowing: () => false,
  toggleFollow: async () => {},
  loadUserCounts: async () => ({ followers: 0, following: 0 }),
});

const FOLLOW_CACHE_KEY = "@follow_following";

export const FollowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [followers, setFollowers] = useState<string[]>([]);

  // Load cached following on mount
  useEffect(() => {
    AsyncStorage.getItem(FOLLOW_CACHE_KEY).then(raw => {
      if (raw) setFollowing(new Set(JSON.parse(raw)));
    }).catch(() => {});
  }, []);

  // Fetch from API when user changes
  useEffect(() => {
    if (!user?.id) return;
    const userId = user.id;

    Promise.all([
      api.get(`/follows/${userId}/following`).catch(() => ({ following: [] })),
      api.get(`/follows/${userId}/followers`).catch(() => ({ followers: [] })),
    ]).then(([fRes, bRes]) => {
      const followingIds: string[] = fRes?.following || [];
      const followerIds: string[] = bRes?.followers || [];
      const set = new Set(followingIds);
      setFollowing(set);
      setFollowers(followerIds);
      AsyncStorage.setItem(FOLLOW_CACHE_KEY, JSON.stringify(followingIds)).catch(() => {});
    }).catch(() => {});
  }, [user?.id]);

  const isFollowing = useCallback((userId: string) => following.has(userId), [following]);

  const toggleFollow = useCallback(async (targetId: string) => {
    if (!user?.id) return;
    const currentlyFollowing = following.has(targetId);

    // Optimistic update
    setFollowing(prev => {
      const next = new Set(prev);
      if (currentlyFollowing) next.delete(targetId); else next.add(targetId);
      AsyncStorage.setItem(FOLLOW_CACHE_KEY, JSON.stringify(Array.from(next))).catch(() => {});
      return next;
    });

    try {
      if (currentlyFollowing) {
        await api.delete("/follows").catch(() =>
          api.post("/follows/unfollow", { followerId: user.id, followingId: targetId })
        );
      } else {
        await api.post("/follows", { followerId: user.id, followingId: targetId });
      }
    } catch {
      // Revert on error
      setFollowing(prev => {
        const next = new Set(prev);
        if (currentlyFollowing) next.add(targetId); else next.delete(targetId);
        return next;
      });
    }
  }, [user?.id, following]);

  const loadUserCounts = useCallback(async (userId: string) => {
    try {
      const res = await api.get(`/follows/${userId}/counts`);
      return { followers: res?.followers || 0, following: res?.following || 0 };
    } catch {
      return { followers: 0, following: 0 };
    }
  }, []);

  return (
    <FollowContext.Provider value={{
      following,
      followers,
      followingCount: following.size,
      followersCount: followers.length,
      isFollowing,
      toggleFollow,
      loadUserCounts,
    }}>
      {children}
    </FollowContext.Provider>
  );
};

export const useFollow = () => useContext(FollowContext);
