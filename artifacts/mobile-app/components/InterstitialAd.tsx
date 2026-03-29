import React, { useState, useEffect, useRef } from "react";
import {
  Animated, Dimensions, Image, Modal, Platform,
  StyleSheet, Text, TouchableOpacity, View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";

const { width: W, height: H } = Dimensions.get("window");

interface Ad {
  id: string;
  type: "banner" | "fullscreen" | "rewarded";
  title: string;
  subtitle: string;
  cta: string;
  image: string;
  brand: string;
  reward?: { amount: number; type: "coins" | "messages" };
}

const ADS_POOL: Ad[] = [
  { id: "ad1", type: "fullscreen", title: "تسوق الآن!", subtitle: "أفضل العروض على الإلكترونيات", cta: "تسوق الآن", image: "https://picsum.photos/400/300?random=101", brand: "نون السعودية" },
  { id: "ad2", type: "fullscreen", title: "رحلتك القادمة", subtitle: "أرخص الأسعار على تذاكر الطيران", cta: "احجز الآن", image: "https://picsum.photos/400/300?random=102", brand: "فلايت نت" },
  { id: "ad3", type: "rewarded", title: "شاهد إعلاناً", subtitle: "احصل على 10 كوينز مجاناً", cta: "شاهد الآن", image: "https://picsum.photos/400/300?random=103", brand: "نجيك برو", reward: { amount: 10, type: "coins" } },
  { id: "ad4", type: "fullscreen", title: "تطبيق VPN الآمن", subtitle: "تصفح بأمان وخصوصية تامة", cta: "جرب مجاناً", image: "https://picsum.photos/400/300?random=104", brand: "سيفزون" },
  { id: "ad5", type: "rewarded", title: "إعلان قصير", subtitle: "شاهد 30 ثانية واحصل على 5 رسائل مجانية", cta: "شاهد", image: "https://picsum.photos/400/300?random=105", brand: "نجيك+", reward: { amount: 5, type: "messages" } },
  { id: "ad6", type: "fullscreen", title: "خصم 50% على VIP", subtitle: "ترقية حسابك الآن واستمتع بمميزات حصرية", cta: "ترقية الآن", image: "https://picsum.photos/400/300?random=106", brand: "نجيك VIP" },
];

interface InterstitialAdProps {
  visible: boolean;
  onClose: (reward?: { amount: number; type: string }) => void;
  type?: "fullscreen" | "rewarded";
  showSkipAfter?: number; // seconds before skip appears (default 5)
}

export const InterstitialAd: React.FC<InterstitialAdProps> = ({
  visible, onClose, type = "fullscreen", showSkipAfter = 5,
}) => {
  const [ad] = useState<Ad>(() => {
    const filtered = ADS_POOL.filter(a => type === "rewarded" ? a.type === "rewarded" : a.type === "fullscreen");
    return filtered[Math.floor(Math.random() * filtered.length)] || ADS_POOL[0];
  });
  const [countdown, setCountdown] = useState(showSkipAfter);
  const [canSkip, setCanSkip] = useState(false);
  const [progress, setProgress] = useState(0);
  const [watching, setWatching] = useState(false);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      setCountdown(showSkipAfter);
      setCanSkip(false);
      setProgress(0);
      setWatching(false);
      progressAnim.setValue(0);
      return;
    }
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    const timer = setInterval(() => {
      setCountdown(p => {
        if (p <= 1) {
          clearInterval(timer);
          setCanSkip(true);
          return 0;
        }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [visible]);

  const handleWatch = () => {
    setWatching(true);
    Animated.timing(progressAnim, { toValue: 1, duration: 30000, useNativeDriver: false }).start(({ finished }) => {
      if (finished) {
        setWatching(false);
        onClose(ad.reward);
      }
    });
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => canSkip && onClose()}>
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <View style={styles.card}>
          {/* Ad label */}
          <View style={styles.adLabel}>
            <Text style={styles.adLabelText}>إعلان</Text>
          </View>

          {/* Skip / countdown */}
          <View style={styles.topRight}>
            {canSkip ? (
              <TouchableOpacity style={styles.skipBtn} onPress={() => onClose()}>
                <Text style={styles.skipText}>تخطي ✕</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.countdownChip}>
                <Text style={styles.countdownText}>{countdown}s</Text>
              </View>
            )}
          </View>

          {/* Ad image */}
          <Image source={{ uri: ad.image }} style={styles.adImage} resizeMode="cover" />
          <LinearGradient colors={["transparent", "rgba(0,0,0,0.85)"]} style={styles.imgOverlay} />

          {/* Brand */}
          <View style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Text style={styles.brandIconText}>{ad.brand.charAt(0)}</Text>
            </View>
            <Text style={styles.brandName}>{ad.brand}</Text>
            <View style={styles.sponsoredBadge}><Text style={styles.sponsoredText}>ممول</Text></View>
          </View>

          {/* Content */}
          <View style={styles.content}>
            <Text style={styles.adTitle}>{ad.title}</Text>
            <Text style={styles.adSubtitle}>{ad.subtitle}</Text>

            {/* Reward info */}
            {ad.reward && (
              <View style={styles.rewardRow}>
                <Text style={styles.rewardText}>
                  🎁 مكافأة: +{ad.reward.amount} {ad.reward.type === "coins" ? "كوينز 🪙" : "رسائل 💬"}
                </Text>
              </View>
            )}

            {/* Progress bar for rewarded */}
            {watching && (
              <View style={styles.progressBar}>
                <Animated.View style={[styles.progressFill, {
                  width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
                }]} />
              </View>
            )}

            {/* CTA */}
            {ad.type === "rewarded" && !watching ? (
              <TouchableOpacity style={styles.ctaBtn} onPress={handleWatch}>
                <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.ctaBtnGrad}>
                  <Text style={styles.ctaText}>▶ {ad.cta}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : ad.type !== "rewarded" ? (
              <TouchableOpacity style={styles.ctaBtn} onPress={() => onClose()}>
                <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.ctaBtnGrad}>
                  <Text style={styles.ctaText}>{ad.cta}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
};

// ── Small banner ad ──────────────────────────────────────────────────────────

interface BannerAdProps {
  onReward?: (reward: { amount: number; type: string }) => void;
}

export const BannerAd: React.FC<BannerAdProps> = ({ onReward }) => {
  const [ad] = useState(() => ADS_POOL[Math.floor(Math.random() * ADS_POOL.length)]);
  const [show, setShow] = useState(true);

  if (!show) return null;

  return (
    <View style={styles.banner}>
      <Image source={{ uri: ad.image }} style={styles.bannerImg} />
      <View style={styles.bannerContent}>
        <Text style={styles.bannerBrand}>{ad.brand} • ممول</Text>
        <Text style={styles.bannerTitle} numberOfLines={1}>{ad.title}</Text>
      </View>
      <TouchableOpacity style={styles.bannerCta} onPress={() => ad.reward && onReward?.(ad.reward)}>
        <Text style={styles.bannerCtaText}>{ad.cta}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setShow(false)} style={styles.bannerClose}>
        <Text style={styles.bannerCloseText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.92)", justifyContent: "center", alignItems: "center" },
  card: { width: W * 0.9, maxWidth: 400, backgroundColor: Colors.dark.surface, borderRadius: 20, overflow: "hidden" },
  adLabel: { position: "absolute", top: 10, left: 10, zIndex: 10, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  adLabelText: { color: Colors.dark.textMuted, fontSize: 10 },
  topRight: { position: "absolute", top: 10, right: 10, zIndex: 10 },
  skipBtn: { backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  skipText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  countdownChip: { backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  countdownText: { color: Colors.accent, fontSize: 13, fontWeight: "700" },
  adImage: { width: "100%", height: 200 },
  imgOverlay: { position: "absolute", top: 100, left: 0, right: 0, height: 100 },
  brandRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingTop: 12 },
  brandIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  brandIconText: { color: "#fff", fontWeight: "800", fontSize: 13 },
  brandName: { flex: 1, color: Colors.dark.text, fontSize: 13, fontWeight: "600", textAlign: "right" },
  sponsoredBadge: { backgroundColor: Colors.dark.surfaceAlt, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  sponsoredText: { color: Colors.dark.textMuted, fontSize: 10 },
  content: { padding: 16, gap: 10 },
  adTitle: { color: Colors.dark.text, fontSize: 18, fontWeight: "800", textAlign: "right" },
  adSubtitle: { color: Colors.dark.textSecondary, fontSize: 14, textAlign: "right" },
  rewardRow: { backgroundColor: Colors.accent + "22", borderRadius: 12, padding: 10, borderWidth: 1, borderColor: Colors.accent + "44" },
  rewardText: { color: Colors.accent, fontSize: 13, fontWeight: "700", textAlign: "right" },
  progressBar: { height: 6, backgroundColor: Colors.dark.border, borderRadius: 3 },
  progressFill: { height: "100%", backgroundColor: Colors.primary, borderRadius: 3 },
  ctaBtn: { borderRadius: 14, overflow: "hidden" },
  ctaBtnGrad: { paddingVertical: 13, alignItems: "center" },
  ctaText: { color: "#fff", fontSize: 15, fontWeight: "700" },

  // Banner
  banner: { flexDirection: "row-reverse", alignItems: "center", backgroundColor: Colors.dark.surface, padding: 10, gap: 8, borderWidth: 1, borderColor: Colors.dark.border, borderRadius: 12, margin: 8 },
  bannerImg: { width: 48, height: 48, borderRadius: 8 },
  bannerContent: { flex: 1 },
  bannerBrand: { color: Colors.dark.textMuted, fontSize: 10, textAlign: "right" },
  bannerTitle: { color: Colors.dark.text, fontSize: 12, fontWeight: "600", textAlign: "right" },
  bannerCta: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  bannerCtaText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  bannerClose: { padding: 4 },
  bannerCloseText: { color: Colors.dark.textMuted, fontSize: 12 },
});
