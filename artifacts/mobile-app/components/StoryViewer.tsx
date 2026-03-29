/**
 * StoryViewer — Full-screen Instagram-style story viewer.
 * Shows progress bars, tap to advance, hold to pause, RTL Arabic.
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Animated, Dimensions, Image, Modal, PanResponder,
  StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View,
  StatusBar,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import type { UserStoryGroup, Story } from "@/contexts/StoriesContext";
import Colors from "@/constants/colors";

const { width: W, height: H } = Dimensions.get("window");

// ── VIP color map ──────────────────────────────────────────────────────────

function vipBorder(level?: string): [string, string] {
  switch (level) {
    case "platinum": return ["#E5E4E2", "#A9A9A9"];
    case "gold":     return ["#FFD700", "#FFA500"];
    case "silver":   return ["#C0C0C0", "#808080"];
    default:         return [Colors.primary, Colors.secondary];
  }
}

// ── Progress Bar ────────────────────────────────────────────────────────────

function ProgressBar({
  active, viewed, duration, paused,
}: { active: boolean; viewed: boolean; duration: number; paused: boolean }) {
  const anim = useRef(new Animated.Value(viewed ? 1 : 0)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (active && !viewed) {
      anim.setValue(0);
      animRef.current = Animated.timing(anim, {
        toValue: 1,
        duration: duration * 1000,
        useNativeDriver: false,
      });
      animRef.current.start();
    } else if (!active) {
      anim.setValue(viewed ? 1 : 0);
    }
  }, [active, viewed, duration]);

  useEffect(() => {
    if (active) {
      if (paused) {
        animRef.current?.stop();
      } else {
        animRef.current?.start();
      }
    }
  }, [paused, active]);

  return (
    <View style={styles.progressBar}>
      <Animated.View
        style={[
          styles.progressFill,
          { width: viewed && !active ? "100%" : anim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) },
        ]}
      />
    </View>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────

export interface StoryViewerProps {
  groups: UserStoryGroup[];
  initialGroupIndex: number;
  visible: boolean;
  onClose: () => void;
  onMarkViewed: (storyId: string) => void;
  onDeleteStory?: (storyId: string) => void;
  currentUserId?: string;
}

export const StoryViewer: React.FC<StoryViewerProps> = ({
  groups, initialGroupIndex, visible, onClose, onMarkViewed, onDeleteStory, currentUserId,
}) => {
  const [groupIdx, setGroupIdx] = useState(initialGroupIndex);
  const [storyIdx, setStoryIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [viewedSet, setViewedSet] = useState<Set<string>>(new Set());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pauseStartRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);

  const group = groups[groupIdx];
  const story = group?.stories[storyIdx];

  // Reset when opening
  useEffect(() => {
    if (visible) {
      setGroupIdx(initialGroupIndex);
      setStoryIdx(0);
    }
  }, [visible, initialGroupIndex]);

  // Mark current story as viewed
  useEffect(() => {
    if (!story || viewedSet.has(story.id)) return;
    setViewedSet(prev => new Set([...prev, story.id]));
    onMarkViewed(story.id);
  }, [story?.id]);

  const advance = useCallback(() => {
    if (!group) return;
    if (storyIdx < group.stories.length - 1) {
      setStoryIdx(i => i + 1);
    } else if (groupIdx < groups.length - 1) {
      setGroupIdx(i => i + 1);
      setStoryIdx(0);
    } else {
      onClose();
    }
  }, [group, storyIdx, groupIdx, groups.length, onClose]);

  const goBack = useCallback(() => {
    if (storyIdx > 0) {
      setStoryIdx(i => i - 1);
    } else if (groupIdx > 0) {
      setGroupIdx(i => i - 1);
      setStoryIdx(0);
    }
  }, [storyIdx, groupIdx]);

  // Auto-advance timer
  useEffect(() => {
    if (!story || !visible || paused) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(advance, (story.duration || 5) * 1000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [story?.id, visible, paused, advance]);

  // Touch handlers
  const handlePressIn = useCallback(() => {
    setPaused(true);
    pauseStartRef.current = Date.now();
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handlePressOut = useCallback(() => {
    const held = Date.now() - pauseStartRef.current;
    setPaused(false);
    if (held < 200) {
      // Tap: advance (right side) or back (left side handled by onTap split)
      advance();
    }
  }, [advance]);

  if (!visible || !group || !story) return null;

  const isOwn = story.authorId === currentUserId;
  const [color1, color2] = vipBorder(group.authorVipLevel);

  return (
    <Modal visible={visible} animationType="fade" transparent={false} statusBarTranslucent onRequestClose={onClose}>
      <StatusBar hidden />
      <View style={styles.container}>
        {/* Background image */}
        <Image source={{ uri: story.mediaUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" blurRadius={2} />
        <LinearGradient
          colors={["rgba(0,0,0,0.3)", "transparent", "rgba(0,0,0,0.6)"]}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Story image */}
        <Image source={{ uri: story.mediaUrl }} style={styles.storyImage} resizeMode="contain" />

        {/* Touch zones: left = back, right = forward, hold = pause */}
        <View style={styles.touchZones} pointerEvents="box-none">
          <TouchableWithoutFeedback
            onPress={goBack}
            onLongPress={handlePressIn}
            onPressOut={() => setPaused(false)}
          >
            <View style={styles.touchLeft} />
          </TouchableWithoutFeedback>
          <TouchableWithoutFeedback
            onPress={advance}
            onLongPress={handlePressIn}
            onPressOut={() => setPaused(false)}
          >
            <View style={styles.touchRight} />
          </TouchableWithoutFeedback>
        </View>

        {/* Top: progress bars + header */}
        <View style={styles.topBar} pointerEvents="none">
          {/* Progress bars */}
          <View style={styles.progressBars}>
            {group.stories.map((s, i) => (
              <ProgressBar
                key={s.id}
                active={i === storyIdx}
                viewed={i < storyIdx || viewedSet.has(s.id)}
                duration={s.duration || 5}
                paused={paused}
              />
            ))}
          </View>

          {/* Author info */}
          <View style={styles.authorRow}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
              <Feather name="x" size={24} color="#fff" />
            </TouchableOpacity>

            <View style={styles.authorInfo}>
              <View style={styles.authorAvatarWrap}>
                <LinearGradient colors={[color1, color2]} style={styles.authorBorder} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                  <Image source={{ uri: group.authorPhoto }} style={styles.authorAvatar} />
                </LinearGradient>
              </View>
              <View>
                <Text style={styles.authorName}>{isOwn ? "قصتي" : group.authorName}</Text>
                <Text style={styles.storyTime}>{formatTime(story.createdAt)}</Text>
              </View>
            </View>

            {/* Options for own story */}
            {isOwn && onDeleteStory && (
              <TouchableOpacity
                onPress={() => { onDeleteStory(story.id); if (group.stories.length === 1) onClose(); else advance(); }}
                style={styles.deleteBtn}
                hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
              >
                <Feather name="trash-2" size={20} color="rgba(255,100,100,0.9)" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Bottom: caption + views */}
        {(story.caption || isOwn) && (
          <View style={styles.bottomBar} pointerEvents="none">
            {story.caption ? (
              <Text style={styles.caption}>{story.caption}</Text>
            ) : null}
            {isOwn && (
              <View style={styles.viewsRow}>
                <Feather name="eye" size={14} color="rgba(255,255,255,0.7)" />
                <Text style={styles.viewsText}>{story.viewCount} مشاهدة</Text>
              </View>
            )}
          </View>
        )}

        {/* Pause indicator */}
        {paused && (
          <View style={styles.pauseOverlay} pointerEvents="none">
            <Feather name="pause" size={48} color="rgba(255,255,255,0.6)" />
          </View>
        )}
      </View>
    </Modal>
  );
};

function formatTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60000) return "الآن";
  if (diff < 3600000) return `${Math.floor(diff / 60000)} د`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} س`;
  return "أمس";
}

// ── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  storyImage: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },

  touchZones: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, flexDirection: "row" },
  touchLeft: { flex: 1 },
  touchRight: { flex: 2 },

  topBar: { position: "absolute", top: 50, left: 0, right: 0, paddingHorizontal: 10 },
  progressBars: { flexDirection: "row-reverse", gap: 3, marginBottom: 12 },
  progressBar: { flex: 1, height: 2.5, backgroundColor: "rgba(255,255,255,0.35)", borderRadius: 2, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: "#fff", borderRadius: 2 },

  authorRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  closeBtn: { padding: 4 },
  authorInfo: { flex: 1, flexDirection: "row-reverse", alignItems: "center", gap: 10, marginRight: 8 },
  authorAvatarWrap: { width: 42, height: 42 },
  authorBorder: { width: 42, height: 42, borderRadius: 21, padding: 2 },
  authorAvatar: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: "#000" },
  authorName: { color: "#fff", fontSize: 14, fontWeight: "700", textAlign: "right" },
  storyTime: { color: "rgba(255,255,255,0.7)", fontSize: 11, textAlign: "right" },
  deleteBtn: { padding: 4 },

  bottomBar: {
    position: "absolute", bottom: 50, left: 0, right: 0,
    paddingHorizontal: 20, paddingVertical: 12,
  },
  caption: { color: "#fff", fontSize: 16, fontWeight: "600", textAlign: "right", textShadowColor: "rgba(0,0,0,0.8)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4, marginBottom: 8 },
  viewsRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  viewsText: { color: "rgba(255,255,255,0.7)", fontSize: 13 },

  pauseOverlay: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
});
