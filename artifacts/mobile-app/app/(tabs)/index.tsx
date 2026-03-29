import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  Animated, Dimensions, Image, Modal, Platform,
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
  ActivityIndicator, TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { UserCard } from "@/components/UserCard";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { useStories, type UserStoryGroup } from "@/contexts/StoriesContext";
import { StoryViewer } from "@/components/StoryViewer";
import { AddStoryModal } from "@/components/AddStoryModal";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ── Mock data ─────────────────────────────────────────────────────────────

const ALL_USERS = [
  { id: "1", displayName: "سارة", gender: "female", age: 24, country: "السعودية", bio: "أحب السفر والمغامرات 🌍 باحثة عن تجارب جديدة", photos: ["https://picsum.photos/400/600?random=11"], interests: ["سفر", "موسيقى", "طبخ"], isOnline: true, vipLevel: "gold", isVerified: true },
  { id: "2", displayName: "نور", gender: "female", age: 22, country: "الإمارات", bio: "طالبة هندسة 👩‍💻 أحب القراءة والفن", photos: ["https://picsum.photos/400/600?random=22"], interests: ["تقنية", "فن", "قراءة"], isOnline: false, vipLevel: "none", isVerified: false },
  { id: "3", displayName: "ريم", gender: "female", age: 26, country: "الكويت", bio: "مصممة جرافيك 🎨 أفكر بالألوان", photos: ["https://picsum.photos/400/600?random=33"], interests: ["تصميم", "رسم", "أنيمي"], isOnline: true, vipLevel: "platinum", isVerified: true },
  { id: "4", displayName: "لمى", gender: "female", age: 25, country: "مصر", bio: "دكتورة أسنان 😁 مهتمة بالصحة والجمال", photos: ["https://picsum.photos/400/600?random=44"], interests: ["رياضة", "صحة", "موسيقى"], isOnline: true, vipLevel: "none", isVerified: false },
  { id: "5", displayName: "هنادي", gender: "female", age: 23, country: "البحرين", bio: "محبة للطبيعة 🌿 أحب المشي في الطبيعة", photos: ["https://picsum.photos/400/600?random=55"], interests: ["طبيعة", "تصوير", "يوغا"], isOnline: false, vipLevel: "gold", isVerified: true },
  { id: "6", displayName: "فارس", gender: "male", age: 28, country: "السعودية", bio: "مبرمج عاشق للتقنية 💻", photos: ["https://picsum.photos/400/600?random=66"], interests: ["تقنية", "ألعاب", "موسيقى"], isOnline: true, vipLevel: "silver", isVerified: true },
  { id: "7", displayName: "عمر", gender: "male", age: 30, country: "الأردن", bio: "مصور فوتوغرافي 📸 أرى العالم بعدسة مختلفة", photos: ["https://picsum.photos/400/600?random=77"], interests: ["تصوير", "سفر", "فن"], isOnline: true, vipLevel: "none", isVerified: false },
  { id: "8", displayName: "دانا", gender: "female", age: 21, country: "قطر", bio: "طالبة طب 🏥 أحب مساعدة الآخرين", photos: ["https://picsum.photos/400/600?random=88"], interests: ["طب", "رياضة", "سفر"], isOnline: true, vipLevel: "silver", isVerified: true },
];

const ONLINE_USERS = ALL_USERS.filter(u => u.isOnline);

const LIVE_STREAMS = [
  { id: "ls_1", title: "جلسة موسيقية 🎶", streamer: { displayName: "سارة", photos: ["https://picsum.photos/80?random=55"] }, viewerCount: 1843, thumbnailUrl: "https://picsum.photos/120?random=55" },
  { id: "ls_2", title: "رياضة مباشر ⚽", streamer: { displayName: "محمد", photos: ["https://picsum.photos/80?random=66"] }, viewerCount: 923, thumbnailUrl: "https://picsum.photos/120?random=66" },
  { id: "ls_3", title: "تعليم تقنية 💻", streamer: { displayName: "أحمد", photos: ["https://picsum.photos/80?random=77"] }, viewerCount: 412, thumbnailUrl: "https://picsum.photos/120?random=77" },
  { id: "ls_4", title: "طبخ وحياة 🍳", streamer: { displayName: "منى", photos: ["https://picsum.photos/80?random=88"] }, viewerCount: 267, thumbnailUrl: "https://picsum.photos/120?random=88" },
];

const COUNTRIES = ["الكل", "السعودية", "الإمارات", "الكويت", "مصر", "البحرين", "قطر", "الأردن", "المغرب", "تونس"];
const INTERESTS_LIST = ["سفر", "موسيقى", "طبخ", "تقنية", "فن", "قراءة", "تصميم", "رياضة", "ألعاب", "تصوير", "طبيعة", "يوغا"];

// ── Filter state ────────────────────────────────────────────────────────────

interface FilterState {
  gender: "all" | "female" | "male";
  ageMin: number;
  ageMax: number;
  country: string;
  onlineOnly: boolean;
  vipOnly: boolean;
  interests: string[];
}

const DEFAULT_FILTER: FilterState = {
  gender: "all", ageMin: 18, ageMax: 50, country: "الكل",
  onlineOnly: false, vipOnly: false, interests: [],
};

function applyFilter(users: typeof ALL_USERS, f: FilterState) {
  return users.filter(u => {
    if (f.gender !== "all" && u.gender !== f.gender) return false;
    if (u.age && (u.age < f.ageMin || u.age > f.ageMax)) return false;
    if (f.country !== "الكل" && u.country !== f.country) return false;
    if (f.onlineOnly && !u.isOnline) return false;
    if (f.vipOnly && u.vipLevel === "none") return false;
    if (f.interests.length > 0 && !f.interests.some(i => u.interests.includes(i))) return false;
    return true;
  });
}

// ── Main component ──────────────────────────────────────────────────────────

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const { storyGroups, markViewed, addStory, deleteStory, viewedIds, loading: storiesLoading } = useStories();

  const [allUsers, setAllUsers] = useState(ALL_USERS);
  const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER);
  const [pendingFilter, setPendingFilter] = useState<FilterState>(DEFAULT_FILTER);
  const [showFilter, setShowFilter] = useState(false);
  const [showMatch, setShowMatch] = useState<{ name: string; photo: string } | null>(null);
  const [storyViewerOpen, setStoryViewerOpen] = useState(false);
  const [storyGroupIdx, setStoryGroupIdx] = useState(0);
  const [showAddStory, setShowAddStory] = useState(false);
  const matchAnim = useRef(new Animated.Value(0)).current;

  const visibleUsers = applyFilter(allUsers, filter);

  const handleLike = useCallback(() => {
    const liked = visibleUsers[0];
    if (!liked) return;
    if (Math.random() > 0.5) {
      setShowMatch({ name: liked.displayName, photo: liked.photos[0] });
      Animated.spring(matchAnim, { toValue: 1, useNativeDriver: true }).start();
      setTimeout(() => {
        Animated.spring(matchAnim, { toValue: 0, useNativeDriver: true }).start(() => setShowMatch(null));
      }, 2800);
    }
    setAllUsers(prev => prev.filter(u => u.id !== liked.id));
  }, [visibleUsers]);

  const handlePass = useCallback(() => {
    const passed = visibleUsers[0];
    if (passed) setAllUsers(prev => prev.filter(u => u.id !== passed.id));
  }, [visibleUsers]);

  const handleSuperLike = useCallback(() => {
    const target = visibleUsers[0];
    if (target) setAllUsers(prev => prev.filter(u => u.id !== target.id));
  }, [visibleUsers]);

  const activeFiltersCount = [
    filter.gender !== "all",
    filter.ageMin !== 18 || filter.ageMax !== 50,
    filter.country !== "الكل",
    filter.onlineOnly,
    filter.vipOnly,
    filter.interests.length > 0,
  ].filter(Boolean).length;

  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        {/* Filter button */}
        <TouchableOpacity onPress={() => { setPendingFilter(filter); setShowFilter(true); }} style={styles.headerBtn}>
          <Feather name="sliders" size={20} color={activeFiltersCount > 0 ? Colors.primary : Colors.dark.text} />
          {activeFiltersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Logo */}
        <View style={styles.logoWrap}>
          <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.logoBg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <Text style={styles.logoStar}>💫</Text>
          </LinearGradient>
          <Text style={styles.logoText}>نجيك</Text>
        </View>

        {/* Notifications */}
        <TouchableOpacity onPress={() => router.push("/notifications" as any)} style={styles.headerBtn}>
          <Feather name="bell" size={20} color={Colors.dark.text} />
          {unreadCount > 0 && (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Stories strip ────────────────────────────────────────────────── */}
      <StoriesStrip
        groups={storyGroups}
        loading={storiesLoading}
        viewedIds={viewedIds}
        currentUserId={user?.id}
        currentUserPhoto={user?.photos?.[0]}
        onOpenGroup={idx => { setStoryGroupIdx(idx); setStoryViewerOpen(true); }}
        onAddStory={() => setShowAddStory(true)}
      />

      {/* ── Live streams strip ─────────────────────────────────────────── */}
      <View style={styles.liveSection}>
        <View style={styles.liveSectionHeader}>
          <View style={styles.liveSectionBadge}>
            <View style={styles.liveSectionDot} />
            <Text style={styles.liveSectionTitle}>بث مباشر</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/(tabs)/live" as any)}>
            <Text style={styles.liveSectionMore}>عرض الكل</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.liveStripContent}>
          {LIVE_STREAMS.map(s => (
            <TouchableOpacity key={s.id} style={styles.liveStreamCard} onPress={() => router.push(`/livestream/${s.id}` as any)} activeOpacity={0.85}>
              <Image source={{ uri: s.thumbnailUrl }} style={styles.liveStreamThumb} />
              <View style={styles.liveStreamOverlay} />
              <View style={styles.liveStreamBadge}>
                <View style={styles.liveStreamDot} />
                <Text style={styles.liveStreamBadgeText}>مباشر</Text>
              </View>
              <View style={styles.liveStreamViewers}>
                <Feather name="eye" size={10} color="#fff" />
                <Text style={styles.liveStreamViewerText}>{s.viewerCount.toLocaleString()}</Text>
              </View>
              <View style={styles.liveStreamBottom}>
                <Image source={{ uri: s.streamer.photos[0] }} style={styles.liveStreamAvatar} />
                <Text style={styles.liveStreamTitle} numberOfLines={1}>{s.title}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── Active filter pills ────────────────────────────────────────── */}
      {activeFiltersCount > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.activePills} contentContainerStyle={{ paddingHorizontal: 16, gap: 6 }}>
          {filter.gender !== "all" && (
            <ActivePill label={filter.gender === "female" ? "بنات" : "شباب"} onRemove={() => setFilter(f => ({ ...f, gender: "all" }))} />
          )}
          {filter.country !== "الكل" && (
            <ActivePill label={filter.country} onRemove={() => setFilter(f => ({ ...f, country: "الكل" }))} />
          )}
          {filter.onlineOnly && <ActivePill label="متصل الآن" onRemove={() => setFilter(f => ({ ...f, onlineOnly: false }))} />}
          {filter.vipOnly && <ActivePill label="VIP فقط" onRemove={() => setFilter(f => ({ ...f, vipOnly: false }))} />}
          {filter.interests.map(i => (
            <ActivePill key={i} label={i} onRemove={() => setFilter(f => ({ ...f, interests: f.interests.filter(x => x !== i) }))} />
          ))}
          <TouchableOpacity onPress={() => setFilter(DEFAULT_FILTER)} style={styles.clearAllPill}>
            <Text style={styles.clearAllText}>مسح الكل</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* ── Card stack ────────────────────────────────────────────────── */}
      <View style={styles.cardStack}>
        {visibleUsers.length === 0 ? (
          <View style={styles.emptyState}>
            <LinearGradient colors={["rgba(255,78,141,0.15)", "transparent"]} style={styles.emptyGradient}>
              <Feather name="heart" size={64} color={Colors.primary} style={{ opacity: 0.5 }} />
            </LinearGradient>
            <Text style={styles.emptyTitle}>لا مزيد من المستخدمين</Text>
            <Text style={styles.emptyText}>
              {activeFiltersCount > 0 ? "جرب تعديل الفلتر لرؤية المزيد" : "تعال مرة أخرى لاحقاً"}
            </Text>
            <TouchableOpacity
              style={styles.refreshBtn}
              onPress={() => { setAllUsers(ALL_USERS); setFilter(DEFAULT_FILTER); }}
            >
              <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.refreshBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Feather name="refresh-cw" size={16} color="#fff" />
                <Text style={styles.refreshBtnText}>إعادة التشغيل</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {visibleUsers.slice(0, 3).map((u, i) => (
              <UserCard
                key={u.id} user={u} isFirst={i === 0}
                onLike={handleLike} onPass={handlePass} onSuperLike={handleSuperLike}
                onPress={() => router.push(`/user/${u.id}` as any)}
              />
            )).reverse()}
          </>
        )}
      </View>

      {/* ── Match popup ────────────────────────────────────────────────── */}
      {showMatch && (
        <Animated.View style={[styles.matchOverlay, {
          opacity: matchAnim,
          transform: [{ scale: matchAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
        }]}>
          <LinearGradient
            colors={["rgba(255,78,141,0.95)", "rgba(139,92,246,0.95)"]}
            style={styles.matchCard}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.matchEmoji}>🎉</Text>
            <Text style={styles.matchTitle}>تطابق!</Text>
            <Image source={{ uri: showMatch.photo }} style={styles.matchPhoto} />
            <Text style={styles.matchName}>{showMatch.name}</Text>
            <Text style={styles.matchText}>أنتما الآن متطابقان، ابدأ المحادثة</Text>
            <TouchableOpacity style={styles.matchBtn} onPress={() => setShowMatch(null)}>
              <Text style={styles.matchBtnText}>ابدأ المحادثة 💬</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      )}

      {/* ── Filter Bottom Sheet ─────────────────────────────────────────── */}
      <FilterSheet
        visible={showFilter}
        filter={pendingFilter}
        onChangeFilter={setPendingFilter}
        onApply={() => { setFilter(pendingFilter); setShowFilter(false); }}
        onClose={() => setShowFilter(false)}
        onReset={() => setPendingFilter(DEFAULT_FILTER)}
      />

      {/* ── Story Viewer ─────────────────────────────────────────────────── */}
      <StoryViewer
        groups={storyGroups}
        initialGroupIndex={storyGroupIdx}
        visible={storyViewerOpen}
        onClose={() => setStoryViewerOpen(false)}
        onMarkViewed={markViewed}
        onDeleteStory={storyId => deleteStory(storyId)}
        currentUserId={user?.id}
      />

      {/* ── Add Story Modal ──────────────────────────────────────────────── */}
      <AddStoryModal
        visible={showAddStory}
        onClose={() => setShowAddStory(false)}
        onSubmit={addStory}
      />
    </View>
  );
}

// ── Stories Strip ────────────────────────────────────────────────────────────

interface StoriesStripProps {
  groups: UserStoryGroup[];
  loading: boolean;
  viewedIds: Set<string>;
  currentUserId?: string;
  currentUserPhoto?: string;
  onOpenGroup: (idx: number) => void;
  onAddStory: () => void;
}

function StoriesStrip({
  groups, loading, viewedIds, currentUserId, currentUserPhoto, onOpenGroup, onAddStory,
}: StoriesStripProps) {
  const hasMyStory = groups.some(g => g.authorId === currentUserId);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.storiesStrip}
      contentContainerStyle={styles.storiesStripContent}
    >
      {/* Add my story button */}
      <TouchableOpacity style={styles.storyItem} onPress={hasMyStory ? () => onOpenGroup(0) : onAddStory}>
        <View style={styles.addStoryWrap}>
          {currentUserPhoto ? (
            <Image source={{ uri: currentUserPhoto }} style={styles.addStoryAvatar} />
          ) : (
            <View style={[styles.addStoryAvatar, { backgroundColor: Colors.dark.surfaceAlt }]} />
          )}
          <LinearGradient
            colors={hasMyStory ? [Colors.primary, Colors.secondary] : ["rgba(255,255,255,0.15)", "rgba(255,255,255,0.05)"]}
            style={styles.addStoryBorder}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          />
          <View style={[styles.addStoryPlusBadge, { backgroundColor: hasMyStory ? Colors.primary : "#555" }]}>
            <Feather name={hasMyStory ? "eye" : "plus"} size={10} color="#fff" />
          </View>
        </View>
        <Text style={styles.storyName} numberOfLines={1}>{hasMyStory ? "قصتي" : "أضف قصة"}</Text>
      </TouchableOpacity>

      {/* Other users' stories */}
      {loading && groups.length === 0 ? (
        <View style={styles.storyLoadingWrap}>
          <ActivityIndicator color={Colors.primary} size="small" />
        </View>
      ) : (
        groups
          .filter(g => g.authorId !== currentUserId)
          .map((group, idx) => {
            const realIdx = groups.indexOf(group);
            const allViewed = !group.hasUnviewed;
            return (
              <TouchableOpacity key={group.authorId} style={styles.storyItem} onPress={() => onOpenGroup(realIdx)}>
                <View style={styles.storyAvatarWrap}>
                  <Image source={{ uri: group.authorPhoto }} style={styles.storyAvatar} />
                  <LinearGradient
                    colors={allViewed
                      ? ["rgba(255,255,255,0.2)", "rgba(255,255,255,0.1)"]
                      : group.authorVipLevel === "gold" ? ["#FFD700", "#FFA500"]
                      : group.authorVipLevel === "platinum" ? ["#E5E4E2", "#A9A9A9"]
                      : [Colors.primary, Colors.secondary]
                    }
                    style={[styles.storyBorder, allViewed && styles.storyBorderViewed]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  />
                  {group.stories.length > 1 && (
                    <View style={styles.storyCountBadge}>
                      <Text style={styles.storyCountText}>{group.stories.length}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.storyName, allViewed && styles.storyNameViewed]} numberOfLines={1}>
                  {group.authorName}
                </Text>
              </TouchableOpacity>
            );
          })
      )}
    </ScrollView>
  );
}

// ── Active Filter Pill ──────────────────────────────────────────────────────

function ActivePill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <TouchableOpacity onPress={onRemove} style={styles.activePill}>
      <Text style={styles.activePillText}>{label}</Text>
      <Feather name="x" size={12} color={Colors.primary} />
    </TouchableOpacity>
  );
}

// ── Filter Bottom Sheet ─────────────────────────────────────────────────────

interface FilterSheetProps {
  visible: boolean;
  filter: FilterState;
  onChangeFilter: (f: FilterState) => void;
  onApply: () => void;
  onClose: () => void;
  onReset: () => void;
}

function FilterSheet({ visible, filter, onChangeFilter, onApply, onClose, onReset }: FilterSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.sheetBackdrop} activeOpacity={1} onPress={onClose} />
      <View style={styles.sheet} >
        <View style={styles.sheetHandle} />

        {/* Sheet header */}
        <View style={styles.sheetHeader}>
          <TouchableOpacity onPress={onReset}>
            <Text style={styles.sheetReset}>إعادة تعيين</Text>
          </TouchableOpacity>
          <Text style={styles.sheetTitle}>الفلتر 🎯</Text>
          <TouchableOpacity onPress={onClose}>
            <Feather name="x" size={22} color={Colors.dark.text} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>

          {/* Gender */}
          <FilterSection title="الجنس">
            <View style={styles.row}>
              {(["all", "female", "male"] as const).map(g => (
                <TouchableOpacity
                  key={g}
                  style={[styles.choiceBtn, filter.gender === g && styles.choiceBtnActive]}
                  onPress={() => onChangeFilter({ ...filter, gender: g })}
                >
                  <Text style={[styles.choiceText, filter.gender === g && styles.choiceTextActive]}>
                    {g === "all" ? "الكل" : g === "female" ? "👩 بنات" : "👨 شباب"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </FilterSection>

          {/* Age range */}
          <FilterSection title={`العمر: ${filter.ageMin} - ${filter.ageMax} سنة`}>
            <View style={styles.ageRow}>
              <View style={styles.ageInput}>
                <Text style={styles.ageLabel}>من</Text>
                <View style={styles.ageControls}>
                  <TouchableOpacity onPress={() => filter.ageMin > 18 && onChangeFilter({ ...filter, ageMin: filter.ageMin - 1 })} style={styles.ageBtn}>
                    <Feather name="minus" size={16} color={Colors.dark.text} />
                  </TouchableOpacity>
                  <Text style={styles.ageValue}>{filter.ageMin}</Text>
                  <TouchableOpacity onPress={() => filter.ageMin < filter.ageMax - 1 && onChangeFilter({ ...filter, ageMin: filter.ageMin + 1 })} style={styles.ageBtn}>
                    <Feather name="plus" size={16} color={Colors.dark.text} />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.ageSep} />
              <View style={styles.ageInput}>
                <Text style={styles.ageLabel}>إلى</Text>
                <View style={styles.ageControls}>
                  <TouchableOpacity onPress={() => filter.ageMax > filter.ageMin + 1 && onChangeFilter({ ...filter, ageMax: filter.ageMax - 1 })} style={styles.ageBtn}>
                    <Feather name="minus" size={16} color={Colors.dark.text} />
                  </TouchableOpacity>
                  <Text style={styles.ageValue}>{filter.ageMax}</Text>
                  <TouchableOpacity onPress={() => filter.ageMax < 65 && onChangeFilter({ ...filter, ageMax: filter.ageMax + 1 })} style={styles.ageBtn}>
                    <Feather name="plus" size={16} color={Colors.dark.text} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </FilterSection>

          {/* Country */}
          <FilterSection title="الدولة">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {COUNTRIES.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[styles.choiceBtn, filter.country === c && styles.choiceBtnActive]}
                  onPress={() => onChangeFilter({ ...filter, country: c })}
                >
                  <Text style={[styles.choiceText, filter.country === c && styles.choiceTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </FilterSection>

          {/* Toggles */}
          <FilterSection title="خيارات إضافية">
            <View style={styles.toggleRow}>
              <TouchableOpacity
                style={[styles.toggleBtn, filter.onlineOnly && styles.toggleBtnActive]}
                onPress={() => onChangeFilter({ ...filter, onlineOnly: !filter.onlineOnly })}
              >
                <Text style={styles.toggleIcon}>{filter.onlineOnly ? "🟢" : "⚫"}</Text>
                <Text style={[styles.toggleText, filter.onlineOnly && styles.toggleTextActive]}>متصل الآن</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, filter.vipOnly && styles.toggleBtnActive]}
                onPress={() => onChangeFilter({ ...filter, vipOnly: !filter.vipOnly })}
              >
                <Text style={styles.toggleIcon}>👑</Text>
                <Text style={[styles.toggleText, filter.vipOnly && styles.toggleTextActive]}>VIP فقط</Text>
              </TouchableOpacity>
            </View>
          </FilterSection>

          {/* Interests */}
          <FilterSection title="الاهتمامات">
            <View style={styles.interestGrid}>
              {INTERESTS_LIST.map(interest => {
                const active = filter.interests.includes(interest);
                return (
                  <TouchableOpacity
                    key={interest}
                    style={[styles.interestTag, active && styles.interestTagActive]}
                    onPress={() => onChangeFilter({
                      ...filter,
                      interests: active
                        ? filter.interests.filter(i => i !== interest)
                        : [...filter.interests, interest],
                    })}
                  >
                    <Text style={[styles.interestText, active && styles.interestTextActive]}>{interest}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </FilterSection>

        </ScrollView>

        {/* Apply button */}
        <TouchableOpacity onPress={onApply} style={styles.applyBtnWrap}>
          <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.applyBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={styles.applyBtnText}>تطبيق الفلتر</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.filterSection}>
      <Text style={styles.filterSectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },

  // Header
  header: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10 },
  headerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.dark.surface, alignItems: "center", justifyContent: "center", position: "relative" },
  logoWrap: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  logoBg: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  logoStar: { fontSize: 16 },
  logoText: { color: Colors.dark.text, fontSize: 22, fontWeight: "800" },
  filterBadge: { position: "absolute", top: -4, left: -4, backgroundColor: Colors.primary, borderRadius: 9, width: 18, height: 18, alignItems: "center", justifyContent: "center" },
  filterBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  notifBadge: { position: "absolute", top: -4, left: -4, backgroundColor: Colors.primary, borderRadius: 9, minWidth: 18, height: 18, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
  notifBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },

  // Stories strip
  storiesStrip: { marginTop: 6, flexGrow: 0 },
  storiesStripContent: { paddingHorizontal: 10, gap: 10, paddingVertical: 6 },
  storyItem: { alignItems: "center", width: 64 },
  storyLoadingWrap: { width: 64, height: 72, alignItems: "center", justifyContent: "center" },

  // Story avatar
  storyAvatarWrap: { width: 58, height: 58, position: "relative", marginBottom: 5 },
  storyAvatar: { width: 52, height: 52, borderRadius: 26, position: "absolute", top: 3, left: 3, backgroundColor: Colors.dark.surfaceAlt },
  storyBorder: { width: 58, height: 58, borderRadius: 29, position: "absolute", top: 0, left: 0 },
  storyBorderViewed: { opacity: 0.35 },
  storyCountBadge: { position: "absolute", bottom: 0, right: 0, backgroundColor: Colors.primary, borderRadius: 8, minWidth: 16, height: 16, alignItems: "center", justifyContent: "center", paddingHorizontal: 3, borderWidth: 1.5, borderColor: Colors.dark.background },
  storyCountText: { color: "#fff", fontSize: 9, fontWeight: "700" },
  storyName: { color: Colors.dark.text, fontSize: 11, textAlign: "center", fontWeight: "600" },
  storyNameViewed: { color: Colors.dark.textMuted, fontWeight: "400" },

  // Add story button
  addStoryWrap: { width: 58, height: 58, position: "relative", marginBottom: 5 },
  addStoryAvatar: { width: 52, height: 52, borderRadius: 26, position: "absolute", top: 3, left: 3 },
  addStoryBorder: { width: 58, height: 58, borderRadius: 29, position: "absolute", top: 0, left: 0 },
  addStoryPlusBadge: { position: "absolute", bottom: 0, right: 0, width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: Colors.dark.background },

  // Active filter pills
  activePills: { marginTop: 6, marginBottom: 2 },
  activePill: { flexDirection: "row-reverse", alignItems: "center", gap: 4, backgroundColor: "rgba(255,78,141,0.12)", borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: Colors.primary + "40" },
  activePillText: { color: Colors.primary, fontSize: 12, fontWeight: "600" },
  clearAllPill: { backgroundColor: Colors.dark.surfaceAlt, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 5 },
  clearAllText: { color: Colors.dark.textSecondary, fontSize: 12 },

  // Card stack
  cardStack: { flex: 1, marginHorizontal: 16, marginTop: 8, marginBottom: Platform.OS === "web" ? 34 : 8, position: "relative" },

  // Empty state
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  emptyGradient: { width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center" },
  emptyTitle: { color: Colors.dark.text, fontSize: 22, fontWeight: "700" },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 15, textAlign: "center", paddingHorizontal: 30 },
  refreshBtn: { marginTop: 8 },
  refreshBtnGradient: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 24 },
  refreshBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  // Match overlay
  matchOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, justifyContent: "center", alignItems: "center", zIndex: 100 },
  matchCard: { borderRadius: 28, padding: 32, alignItems: "center", margin: 24, width: SCREEN_WIDTH - 48 },
  matchEmoji: { fontSize: 48, marginBottom: 8 },
  matchTitle: { color: "#fff", fontSize: 36, fontWeight: "800", marginBottom: 16 },
  matchPhoto: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: "rgba(255,255,255,0.6)", marginBottom: 12 },
  matchName: { color: "#fff", fontSize: 20, fontWeight: "700", marginBottom: 6 },
  matchText: { color: "rgba(255,255,255,0.85)", fontSize: 15, textAlign: "center", marginBottom: 20 },
  matchBtn: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, paddingHorizontal: 24, paddingVertical: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.4)" },
  matchBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  // Filter sheet
  sheetBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
  sheet: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: "85%", minHeight: "60%" },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.dark.border, borderRadius: 2, alignSelf: "center", marginTop: 10, marginBottom: 4 },
  sheetHeader: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  sheetTitle: { color: Colors.dark.text, fontSize: 18, fontWeight: "700" },
  sheetReset: { color: Colors.primary, fontSize: 14 },

  // Filter section
  filterSection: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 6 },
  filterSectionTitle: { color: Colors.dark.textSecondary, fontSize: 13, fontWeight: "600", marginBottom: 10, textAlign: "right" },

  // Choice buttons
  row: { flexDirection: "row-reverse", gap: 8, flexWrap: "wrap" },
  choiceBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.dark.surfaceAlt, borderWidth: 1, borderColor: Colors.dark.border },
  choiceBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  choiceText: { color: Colors.dark.textSecondary, fontSize: 14, fontWeight: "600" },
  choiceTextActive: { color: "#fff" },

  // Age range
  ageRow: { flexDirection: "row-reverse", gap: 12, alignItems: "center" },
  ageInput: { flex: 1, alignItems: "center" },
  ageLabel: { color: Colors.dark.textSecondary, fontSize: 12, marginBottom: 8, textAlign: "center" },
  ageControls: { flexDirection: "row-reverse", alignItems: "center", gap: 12, backgroundColor: Colors.dark.surfaceAlt, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  ageBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.dark.card, alignItems: "center", justifyContent: "center" },
  ageValue: { color: Colors.dark.text, fontSize: 18, fontWeight: "700", minWidth: 32, textAlign: "center" },
  ageSep: { width: 1, height: 40, backgroundColor: Colors.dark.border },

  // Toggles
  toggleRow: { flexDirection: "row-reverse", gap: 10 },
  toggleBtn: { flex: 1, flexDirection: "row-reverse", alignItems: "center", gap: 8, padding: 12, borderRadius: 14, backgroundColor: Colors.dark.surfaceAlt, borderWidth: 1, borderColor: Colors.dark.border },
  toggleBtnActive: { borderColor: Colors.primary, backgroundColor: "rgba(255,78,141,0.08)" },
  toggleIcon: { fontSize: 18 },
  toggleText: { color: Colors.dark.textSecondary, fontSize: 13, fontWeight: "600", flex: 1, textAlign: "right" },
  toggleTextActive: { color: Colors.primary },

  // Interests grid
  interestGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  interestTag: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: Colors.dark.surfaceAlt, borderWidth: 1, borderColor: Colors.dark.border },
  interestTagActive: { backgroundColor: "rgba(255,78,141,0.12)", borderColor: Colors.primary },
  interestText: { color: Colors.dark.textSecondary, fontSize: 13 },
  interestTextActive: { color: Colors.primary, fontWeight: "600" },

  // Apply button
  applyBtnWrap: { padding: 20 },
  applyBtn: { borderRadius: 20, paddingVertical: 16, alignItems: "center" },
  applyBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  // Live streams section
  liveSection: { marginTop: 6, marginBottom: 2 },
  liveSectionHeader: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, marginBottom: 8 },
  liveSectionBadge: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  liveSectionDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#FF0000" },
  liveSectionTitle: { color: Colors.dark.text, fontSize: 15, fontWeight: "700" },
  liveSectionMore: { color: Colors.primary, fontSize: 12 },
  liveStripContent: { paddingHorizontal: 14, gap: 10 },
  liveStreamCard: { width: 130, height: 180, borderRadius: 14, overflow: "hidden", backgroundColor: Colors.dark.card },
  liveStreamThumb: { position: "absolute", width: "100%", height: "100%" },
  liveStreamOverlay: { position: "absolute", width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.35)" },
  liveStreamBadge: { position: "absolute", top: 8, right: 8, flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FF0000CC", borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  liveStreamDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#fff" },
  liveStreamBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  liveStreamViewers: { position: "absolute", top: 8, left: 8, flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  liveStreamViewerText: { color: "#fff", fontSize: 10 },
  liveStreamBottom: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 8 },
  liveStreamAvatar: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: Colors.primary, marginBottom: 3 },
  liveStreamTitle: { color: "#fff", fontSize: 11, fontWeight: "600", textAlign: "right" },
});
