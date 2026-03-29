import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const COUNTRIES = ["السعودية", "الإمارات", "مصر", "الكويت", "قطر", "البحرين", "عمان", "الأردن", "العراق", "المغرب"];

export default function AuthScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<"welcome" | "register">("welcome");
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    displayName: "",
    phone: "",
    gender: "male" as "male" | "female",
    birthdate: "2000-01-01",
    country: "السعودية",
    bio: "",
  });

  const handleRegister = async () => {
    if (!form.displayName.trim() || !form.phone.trim()) {
      Alert.alert("خطأ", "الاسم ورقم الهاتف مطلوبان");
      return;
    }

    setIsLoading(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Demo login — create a local user
    const mockUser = {
      id: Date.now().toString(),
      displayName: form.displayName,
      gender: form.gender,
      birthdate: form.birthdate,
      country: form.country,
      bio: form.bio,
      phone: form.phone,
      photos: [],
      interests: [],
      isVerified: false,
      isOnline: true,
      vipLevel: "none" as const,
      coins: 100,
      pearls: 0,
      diamonds: 0,
      level: 1,
      role: "user",
    };

    await login(mockUser, `demo_token_${mockUser.id}`);
    setIsLoading(false);
    router.replace("/(tabs)");
  };

  if (step === "welcome") {
    return (
      <LinearGradient colors={["#1A0033", "#0D0B14", "#1A0033"]} style={styles.welcome}>
        <View style={{ paddingTop: Platform.OS === "web" ? 67 : insets.top + 20 }}>
          <View style={styles.logoWrap}>
            <Text style={styles.logo}>💫</Text>
            <Text style={styles.appName}>نجيك</Text>
            <Text style={styles.tagline}>تعارف، تواصل، عيش لحظات لا تُنسى</Text>
          </View>

          <View style={styles.features}>
            {[
              { icon: "❤️", text: "تطابق مع أشخاص مميزين" },
              { icon: "🎙️", text: "غرف صوتية تفاعلية" },
              { icon: "🎁", text: "أرسل هدايا افتراضية" },
              { icon: "👑", text: "حسابات VIP مميزة" },
            ].map((f, i) => (
              <View key={i} style={styles.feature}>
                <Text style={styles.featureIcon}>{f.icon}</Text>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setStep("register")}>
              <Text style={styles.primaryBtnText}>ابدأ الآن مجاناً</Text>
            </TouchableOpacity>
            <Text style={styles.terms}>بالمتابعة أنت توافق على شروط الاستخدام وسياسة الخصوصية</Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => setStep("welcome")} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← رجوع</Text>
          </TouchableOpacity>

          <Text style={styles.formTitle}>أنشئ حسابك</Text>
          <Text style={styles.formSubtitle}>معلومات أساسية للبدء</Text>

          <View style={styles.field}>
            <Text style={styles.label}>الاسم الظاهر</Text>
            <TextInput
              style={styles.input}
              placeholder="أدخل اسمك"
              placeholderTextColor={Colors.dark.textMuted}
              value={form.displayName}
              onChangeText={t => setForm(f => ({ ...f, displayName: t }))}
              textAlign="right"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>رقم الهاتف</Text>
            <TextInput
              style={styles.input}
              placeholder="+966 5XX XXX XXX"
              placeholderTextColor={Colors.dark.textMuted}
              keyboardType="phone-pad"
              value={form.phone}
              onChangeText={t => setForm(f => ({ ...f, phone: t }))}
              textAlign="right"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>الجنس</Text>
            <View style={styles.genderRow}>
              {(["male", "female"] as const).map(g => (
                <TouchableOpacity
                  key={g}
                  style={[styles.genderBtn, form.gender === g && styles.genderBtnActive]}
                  onPress={() => setForm(f => ({ ...f, gender: g }))}
                >
                  <Text style={[styles.genderBtnText, form.gender === g && styles.genderBtnTextActive]}>
                    {g === "male" ? "👨 ذكر" : "👩 أنثى"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>الدولة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.countryScroll}>
              {COUNTRIES.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[styles.countryBtn, form.country === c && styles.countryBtnActive]}
                  onPress={() => setForm(f => ({ ...f, country: c }))}
                >
                  <Text style={[styles.countryText, form.country === c && styles.countryTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>نبذة عنك (اختياري)</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              placeholder="اكتب شيئاً عن نفسك..."
              placeholderTextColor={Colors.dark.textMuted}
              value={form.bio}
              onChangeText={t => setForm(f => ({ ...f, bio: t }))}
              multiline
              numberOfLines={3}
              textAlign="right"
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>إنشاء الحساب</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  welcome: { flex: 1, paddingHorizontal: 24 },
  container: { flex: 1, backgroundColor: Colors.dark.background },
  logoWrap: { alignItems: "center", paddingVertical: 40 },
  logo: { fontSize: 64, marginBottom: 12 },
  appName: { color: Colors.primary, fontSize: 48, fontWeight: "800", letterSpacing: 2 },
  tagline: { color: Colors.dark.textSecondary, fontSize: 16, textAlign: "center", marginTop: 8 },
  features: { gap: 16, marginBottom: 40 },
  feature: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  featureIcon: { fontSize: 28, width: 44, textAlign: "center" },
  featureText: { color: Colors.dark.text, fontSize: 16 },
  buttons: { gap: 12 },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  primaryBtnText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  terms: { color: Colors.dark.textMuted, fontSize: 12, textAlign: "center" },
  form: { padding: 24, paddingBottom: 40 },
  backBtn: { marginBottom: 20 },
  backBtnText: { color: Colors.dark.textSecondary, fontSize: 16 },
  formTitle: { color: Colors.dark.text, fontSize: 28, fontWeight: "800", textAlign: "right", marginBottom: 6 },
  formSubtitle: { color: Colors.dark.textSecondary, fontSize: 15, textAlign: "right", marginBottom: 24 },
  field: { marginBottom: 20 },
  label: { color: Colors.dark.textSecondary, fontSize: 14, textAlign: "right", marginBottom: 8 },
  input: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 14,
    padding: 14,
    color: Colors.dark.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  bioInput: { height: 90 },
  genderRow: { flexDirection: "row-reverse", gap: 12 },
  genderBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    alignItems: "center",
  },
  genderBtnActive: { backgroundColor: Colors.primary + "22", borderColor: Colors.primary },
  genderBtnText: { color: Colors.dark.textSecondary, fontSize: 15, fontWeight: "600" },
  genderBtnTextActive: { color: Colors.primary },
  countryScroll: { flexDirection: "row" },
  countryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    marginLeft: 8,
  },
  countryBtnActive: { backgroundColor: Colors.primary + "22", borderColor: Colors.primary },
  countryText: { color: Colors.dark.textSecondary, fontSize: 14 },
  countryTextActive: { color: Colors.primary },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: "#fff", fontSize: 18, fontWeight: "700" },
});
