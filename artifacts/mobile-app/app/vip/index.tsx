import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const VIP_PLANS = [
  {
    level: "vip1", name: "VIP البرونزي", emoji: "🥉", color: "#CD7F32",
    monthlyPrice: 9.99, yearlyPrice: 99.99,
    features: ["إعجابات يومية غير محدودة", "رؤية من أعجب بك", "شارة VIP برونزية", "إزالة الإعلانات"],
  },
  {
    level: "vip2", name: "VIP الذهبي", emoji: "🥇", color: "#FFD700",
    monthlyPrice: 19.99, yearlyPrice: 199.99,
    features: ["كل مزايا البرونزي", "Super Like يومي × 10", "شارة VIP ذهبية", "ظهور مميز في الاكتشاف", "5000 كوينز شهرياً"],
  },
  {
    level: "vip3", name: "VIP البلاتيني", emoji: "💎", color: "#E5E4E2",
    monthlyPrice: 39.99, yearlyPrice: 399.99,
    features: ["كل مزايا الذهبي", "Super Like يومي غير محدود", "شارة VIP بلاتينية مضيئة", "ظهور أول في الاكتشاف", "15000 كوينز شهرياً", "دعم أولوية 24/7"],
  },
];

export default function VIPScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const [selectedPlan, setSelectedPlan] = React.useState(VIP_PLANS[1]);
  const [duration, setDuration] = React.useState<"monthly" | "yearly">("monthly");
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const handleSubscribe = () => {
    Alert.alert(
      "اشتراك VIP",
      `هل تريد الاشتراك في ${selectedPlan.name} مقابل $${duration === "monthly" ? selectedPlan.monthlyPrice : selectedPlan.yearlyPrice}/${duration === "monthly" ? "شهر" : "سنة"}؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "اشترك",
          onPress: () => {
            updateUser({ vipLevel: selectedPlan.level });
            Alert.alert("مبروك! 👑", `أنت الآن ${selectedPlan.name}!`);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.title}>👑 اشتراك VIP</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient colors={["#2D1B69", Colors.dark.background]} style={styles.banner}>
          <Text style={styles.bannerTitle}>ترقَّ وعيش تجربة لا تُنسى</Text>
          <Text style={styles.bannerSubtitle}>ميزات حصرية وأولوية الظهور</Text>

          {/* Duration switch */}
          <View style={styles.durationSwitch}>
            <TouchableOpacity
              style={[styles.durationBtn, duration === "yearly" && styles.durationBtnActive]}
              onPress={() => setDuration("yearly")}
            >
              <Text style={[styles.durationText, duration === "yearly" && styles.durationTextActive]}>سنوياً (-17%)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.durationBtn, duration === "monthly" && styles.durationBtnActive]}
              onPress={() => setDuration("monthly")}
            >
              <Text style={[styles.durationText, duration === "monthly" && styles.durationTextActive]}>شهرياً</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.plans}>
          {VIP_PLANS.map(plan => (
            <TouchableOpacity
              key={plan.level}
              style={[styles.planCard, selectedPlan.level === plan.level && { borderColor: plan.color }]}
              onPress={() => setSelectedPlan(plan)}
              activeOpacity={0.8}
            >
              {selectedPlan.level === plan.level && (
                <View style={[styles.selectedBadge, { backgroundColor: plan.color }]}>
                  <Feather name="check" size={12} color="#000" />
                </View>
              )}
              <View style={styles.planHeader}>
                <View>
                  <Text style={styles.planPrice}>
                    ${duration === "monthly" ? plan.monthlyPrice : plan.yearlyPrice}
                    <Text style={styles.planPeriod}>/{duration === "monthly" ? "شهر" : "سنة"}</Text>
                  </Text>
                </View>
                <View style={styles.planTitleRow}>
                  <Text style={styles.planEmoji}>{plan.emoji}</Text>
                  <Text style={[styles.planName, { color: plan.color }]}>{plan.name}</Text>
                </View>
              </View>

              <View style={styles.features}>
                {plan.features.map((f, i) => (
                  <View key={i} style={styles.feature}>
                    <Text style={styles.featureIcon}>✅</Text>
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.subscribeWrap}>
          <TouchableOpacity
            style={[styles.subscribeBtn, { backgroundColor: selectedPlan.color }]}
            onPress={handleSubscribe}
          >
            <Text style={styles.subscribeBtnText}>
              اشترك في {selectedPlan.name} · ${duration === "monthly" ? selectedPlan.monthlyPrice : selectedPlan.yearlyPrice}
            </Text>
          </TouchableOpacity>
          <Text style={styles.cancelNote}>يمكنك إلغاء الاشتراك في أي وقت</Text>
        </View>

        <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom + 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  title: { color: Colors.dark.text, fontSize: 20, fontWeight: "800" },
  banner: { alignItems: "center", paddingVertical: 32, paddingHorizontal: 24 },
  bannerTitle: { color: "#fff", fontSize: 24, fontWeight: "800", textAlign: "center", marginBottom: 8 },
  bannerSubtitle: { color: Colors.dark.textSecondary, fontSize: 15, textAlign: "center", marginBottom: 20 },
  durationSwitch: {
    flexDirection: "row-reverse",
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    padding: 4,
  },
  durationBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16 },
  durationBtnActive: { backgroundColor: Colors.primary },
  durationText: { color: Colors.dark.textSecondary, fontWeight: "600" },
  durationTextActive: { color: "#fff" },
  plans: { paddingHorizontal: 16, gap: 12, marginBottom: 20 },
  planCard: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: Colors.dark.border,
    position: "relative",
  },
  selectedBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  planHeader: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  planTitleRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  planEmoji: { fontSize: 24 },
  planName: { fontSize: 18, fontWeight: "800" },
  planPrice: { color: Colors.dark.text, fontSize: 22, fontWeight: "800" },
  planPeriod: { color: Colors.dark.textMuted, fontSize: 14, fontWeight: "400" },
  features: { gap: 10 },
  feature: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  featureIcon: { fontSize: 14 },
  featureText: { color: Colors.dark.textSecondary, fontSize: 14 },
  subscribeWrap: { paddingHorizontal: 16, alignItems: "center", gap: 8, marginBottom: 16 },
  subscribeBtn: { width: "100%", borderRadius: 24, paddingVertical: 16, alignItems: "center" },
  subscribeBtnText: { color: "#000", fontSize: 16, fontWeight: "800" },
  cancelNote: { color: Colors.dark.textMuted, fontSize: 13 },
});
