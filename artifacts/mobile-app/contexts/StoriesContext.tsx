/**
 * StoriesContext — manages stories loading, creation, and viewed state.
 * Stories are fetched from the API (Firebase-backed or in-memory).
 * Only stories from people you've communicated with (contacts) are shown.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "@/lib/api";
import { useAuth } from "./AuthContext";

// ── Types ──────────────────────────────────────────────────────────────────

export interface Story {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  authorVipLevel?: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  caption?: string;
  duration: number;
  viewedBy: string[];
  viewCount: number;
  createdAt: string;
  expiresAt: string;
}

// Grouped stories per user (like Instagram)
export interface UserStoryGroup {
  authorId: string;
  authorName: string;
  authorPhoto: string;
  authorVipLevel?: string;
  stories: Story[];
  hasUnviewed: boolean;
  latestAt: string;
}

interface StoriesContextType {
  storyGroups: UserStoryGroup[];
  myStories: Story[];
  loading: boolean;
  refresh: () => void;
  markViewed: (storyId: string) => void;
  addStory: (data: { mediaUrl: string; mediaType: "image" | "video"; caption?: string }) => Promise<Story | null>;
  deleteStory: (storyId: string) => Promise<void>;
  viewedIds: Set<string>;
}

const StoriesContext = createContext<StoriesContextType>({
  storyGroups: [],
  myStories: [],
  loading: false,
  refresh: () => {},
  markViewed: () => {},
  addStory: async () => null,
  deleteStory: async () => {},
  viewedIds: new Set(),
});

// ── Demo contacts: IDs of users we've talked to ────────────────────────────
// In production, this comes from /api/chat/contacts or matches
const DEMO_CONTACT_IDS = ["user_1", "user_3", "user_4", "user_5", "user_7"];

const VIEWED_KEY = "@stories_viewed";

export const StoriesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [allStories, setAllStories] = useState<Story[]>([]);
  const [myStories, setMyStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());
  const isMounted = useRef(true);

  // Load already-viewed story IDs from storage
  useEffect(() => {
    AsyncStorage.getItem(VIEWED_KEY).then(raw => {
      if (raw) setViewedIds(new Set(JSON.parse(raw)));
    }).catch(() => {});
    return () => { isMounted.current = false; };
  }, []);

  const fetchStories = useCallback(async () => {
    if (!isMounted.current) return;
    setLoading(true);
    try {
      // Contacts: demo IDs + current user (to show own story first)
      const contactIds = [...DEMO_CONTACT_IDS];
      const userId = user?.id || "demo_user";
      const params = `?userId=${userId}&contacts=${contactIds.join(",")}`;
      const res = await api.get(`/stories${params}`);
      const stories: Story[] = res?.stories || [];

      if (isMounted.current) {
        // Separate own vs others
        setMyStories(stories.filter(s => s.authorId === userId));
        setAllStories(stories.filter(s => s.authorId !== userId));
      }
    } catch {
      // silently use empty on error
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchStories();
    const interval = setInterval(fetchStories, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, [fetchStories]);

  // Group stories by author
  const storyGroups: UserStoryGroup[] = React.useMemo(() => {
    const map = new Map<string, UserStoryGroup>();

    // My stories first
    if (myStories.length > 0) {
      const me = myStories[0];
      map.set(user?.id || "me", {
        authorId: user?.id || "me",
        authorName: user?.displayName || "أنا",
        authorPhoto: user?.photos?.[0] || me.authorPhoto,
        authorVipLevel: user?.vipLevel,
        stories: myStories.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
        hasUnviewed: myStories.some(s => !viewedIds.has(s.id)),
        latestAt: myStories.reduce((l, s) => s.createdAt > l ? s.createdAt : l, ""),
      });
    }

    // Others' stories
    allStories.forEach(story => {
      if (!map.has(story.authorId)) {
        map.set(story.authorId, {
          authorId: story.authorId,
          authorName: story.authorName,
          authorPhoto: story.authorPhoto,
          authorVipLevel: story.authorVipLevel,
          stories: [],
          hasUnviewed: false,
          latestAt: story.createdAt,
        });
      }
      const group = map.get(story.authorId)!;
      group.stories.push(story);
      if (!viewedIds.has(story.id)) group.hasUnviewed = true;
      if (story.createdAt > group.latestAt) group.latestAt = story.createdAt;
    });

    // Sort groups: unviewed first, then by latest story
    return Array.from(map.values())
      .map(g => ({ ...g, stories: g.stories.sort((a, b) => a.createdAt.localeCompare(b.createdAt)) }))
      .sort((a, b) => {
        if (a.authorId === (user?.id || "me")) return -1;
        if (b.authorId === (user?.id || "me")) return 1;
        if (a.hasUnviewed !== b.hasUnviewed) return a.hasUnviewed ? -1 : 1;
        return b.latestAt.localeCompare(a.latestAt);
      });
  }, [allStories, myStories, viewedIds, user]);

  const markViewed = useCallback((storyId: string) => {
    setViewedIds(prev => {
      const next = new Set(prev);
      next.add(storyId);
      AsyncStorage.setItem(VIEWED_KEY, JSON.stringify(Array.from(next))).catch(() => {});
      return next;
    });
    // Fire-and-forget to API
    const userId = user?.id || "demo_user";
    api.post(`/stories/${storyId}/view`, { viewerId: userId }).catch(() => {});
  }, [user?.id]);

  const addStory = useCallback(async (data: {
    mediaUrl: string;
    mediaType: "image" | "video";
    caption?: string;
  }): Promise<Story | null> => {
    if (!user) return null;
    try {
      const res = await api.post("/stories", {
        authorId: user.id,
        authorName: user.displayName,
        authorPhoto: user.photos?.[0] || "",
        authorVipLevel: user.vipLevel,
        ...data,
      });
      const story: Story = res.story;
      setMyStories(prev => [...prev, story]);
      return story;
    } catch {
      return null;
    }
  }, [user]);

  const deleteStory = useCallback(async (storyId: string) => {
    if (!user) return;
    try {
      await api.delete(`/stories/${storyId}`);
      setMyStories(prev => prev.filter(s => s.id !== storyId));
    } catch {}
  }, [user]);

  return (
    <StoriesContext.Provider value={{
      storyGroups, myStories, loading, refresh: fetchStories,
      markViewed, addStory, deleteStory, viewedIds,
    }}>
      {children}
    </StoriesContext.Provider>
  );
};

export const useStories = () => useContext(StoriesContext);
