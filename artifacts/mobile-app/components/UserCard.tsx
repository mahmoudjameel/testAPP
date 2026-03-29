import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

interface UserCardProps {
  user: {
    id: string;
    displayName: string;
    gender: string;
    age?: number;
    country?: string;
    bio?: string;
    photos: string[];
    interests: string[];
    isOnline: boolean;
    vipLevel: string;
    isVerified: boolean;
  };
  onLike: () => void;
  onPass: () => void;
  onSuperLike: () => void;
  onPress: () => void;
  isFirst: boolean;
}

export const UserCard: React.FC<UserCardProps> = ({
  user, onLike, onPass, onSuperLike, onPress, isFirst
}) => {
  const pan = useRef(new Animated.ValueXY()).current;
  const [photoIndex, setPhotoIndex] = useState(0);

  const rotate = pan.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: ["-30deg", "0deg", "30deg"],
    extrapolate: "clamp",
  });

  const likeOpacity = pan.x.interpolate({ inputRange: [0, SCREEN_WIDTH * 0.2], outputRange: [0, 1], extrapolate: "clamp" });
  const passOpacity = pan.x.interpolate({ inputRange: [-SCREEN_WIDTH * 0.2, 0], outputRange: [1, 0], extrapolate: "clamp" });

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => isFirst,
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, { dx }) => {
      if (dx > SWIPE_THRESHOLD) {
        Animated.spring(pan, { toValue: { x: SCREEN_WIDTH * 1.5, y: 0 }, useNativeDriver: false }).start(() => {
          onLike();
          pan.setValue({ x: 0, y: 0 });
        });
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else if (dx < -SWIPE_THRESHOLD) {
        Animated.spring(pan, { toValue: { x: -SCREEN_WIDTH * 1.5, y: 0 }, useNativeDriver: false }).start(() => {
          onPass();
          pan.setValue({ x: 0, y: 0 });
        });
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else {
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      }
    },
  });

  const photos = user.photos.length > 0 ? user.photos : ["https://picsum.photos/400/600?random=" + user.id];
  const currentPhoto = photos[photoIndex];

  return (
    <Animated.View
      style={[
        styles.card,
        isFirst && {
          transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }],
        },
      ]}
      {...(isFirst ? panResponder.panHandlers : {})}
    >
      <TouchableOpacity activeOpacity={1} onPress={onPress} style={styles.cardInner}>
        <Image source={{ uri: currentPhoto }} style={styles.image} resizeMode="cover" />

        {/* Photo indicator */}
        {photos.length > 1 && (
          <View style={styles.photoIndicator}>
            {photos.map((_, i) => (
              <View key={i} style={[styles.dot, i === photoIndex && styles.dotActive]} />
            ))}
          </View>
        )}

        {/* Photo navigation */}
        {photos.length > 1 && (
          <View style={styles.photoNav}>
            <TouchableOpacity
              style={styles.photoNavLeft}
              onPress={() => setPhotoIndex(Math.max(0, photoIndex - 1))}
            />
            <TouchableOpacity
              style={styles.photoNavRight}
              onPress={() => setPhotoIndex(Math.min(photos.length - 1, photoIndex + 1))}
            />
          </View>
        )}

        {/* Gradient overlay */}
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.85)"]}
          style={styles.gradient}
          pointerEvents="none"
        />

        {/* Like/Pass indicator */}
        {isFirst && (
          <>
            <Animated.View style={[styles.likeLabel, { opacity: likeOpacity }]}>
              <Text style={styles.likeLabelText}>❤️ إعجاب</Text>
            </Animated.View>
            <Animated.View style={[styles.passLabel, { opacity: passOpacity }]}>
              <Text style={styles.passLabelText}>✗ تجاوز</Text>
            </Animated.View>
          </>
        )}

        {/* User info */}
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>
              {user.displayName}
              {user.age ? `, ${user.age}` : ""}
            </Text>
            {user.isVerified && <Feather name="check-circle" size={18} color={Colors.primary} style={{ marginRight: 6 }} />}
            {user.vipLevel !== "none" && <Text style={styles.vipBadge}>VIP</Text>}
          </View>
          <View style={styles.metaRow}>
            {user.isOnline && <View style={styles.onlineDot} />}
            {user.country && (
              <Text style={styles.meta}>📍 {user.country}</Text>
            )}
          </View>
          {user.bio && <Text style={styles.bio} numberOfLines={2}>{user.bio}</Text>}
          {user.interests.length > 0 && (
            <View style={styles.interests}>
              {user.interests.slice(0, 3).map((interest, i) => (
                <View key={i} style={styles.interestTag}>
                  <Text style={styles.interestText}>{interest}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Action buttons */}
      {isFirst && (
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionBtn, styles.passBtn]} onPress={onPass}>
            <Feather name="x" size={28} color="#FF5555" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.superBtn]} onPress={onSuperLike}>
            <Feather name="star" size={22} color={Colors.accent} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.likeBtn]} onPress={onLike}>
            <Feather name="heart" size={26} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: Colors.dark.card,
  },
  cardInner: { flex: 1 },
  image: { position: "absolute", width: "100%", height: "100%" },
  gradient: { position: "absolute", bottom: 0, left: 0, right: 0, height: "55%" },
  photoIndicator: {
    position: "absolute",
    top: 12,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 4,
  },
  dot: {
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  dotActive: { backgroundColor: "#fff" },
  photoNav: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 160,
    flexDirection: "row",
  },
  photoNavLeft: { flex: 1 },
  photoNavRight: { flex: 1 },
  likeLabel: {
    position: "absolute",
    top: 60,
    left: 20,
    borderWidth: 3,
    borderColor: Colors.primary,
    borderRadius: 8,
    padding: 8,
    transform: [{ rotate: "-25deg" }],
  },
  likeLabelText: { color: Colors.primary, fontSize: 24, fontWeight: "800" },
  passLabel: {
    position: "absolute",
    top: 60,
    right: 20,
    borderWidth: 3,
    borderColor: "#FF5555",
    borderRadius: 8,
    padding: 8,
    transform: [{ rotate: "25deg" }],
  },
  passLabelText: { color: "#FF5555", fontSize: 24, fontWeight: "800" },
  info: { position: "absolute", bottom: 80, left: 16, right: 16 },
  nameRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6, marginBottom: 4 },
  name: { color: "#fff", fontSize: 24, fontWeight: "700", flex: 1, textAlign: "right" },
  vipBadge: {
    backgroundColor: Colors.accent,
    color: "#000",
    fontSize: 10,
    fontWeight: "700",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  metaRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8, marginBottom: 6 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.dark.online },
  meta: { color: Colors.dark.textSecondary, fontSize: 13 },
  bio: { color: Colors.dark.textSecondary, fontSize: 14, textAlign: "right", marginBottom: 8 },
  interests: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 6 },
  interestTag: {
    backgroundColor: "rgba(255,78,141,0.2)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  interestText: { color: Colors.primary, fontSize: 12 },
  actions: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  actionBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dark.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  passBtn: { borderWidth: 1.5, borderColor: "#FF555544" },
  superBtn: { borderWidth: 1.5, borderColor: Colors.accent + "44", width: 48, height: 48, borderRadius: 24 },
  likeBtn: { borderWidth: 1.5, borderColor: Colors.primary + "44" },
});
