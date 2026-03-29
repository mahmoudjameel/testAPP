import React, { useState } from "react";
import {
  KeyboardAvoidingView, Platform, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View, Alert, ActivityIndicator, Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";
import { api } from "@/lib/api";

const FIREBASE_API_KEY = process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "";
const COUNTRIES = ["السعودية", "الإمارات", "مصر", "الكويت", "قطر", "البحرين", "عمان", "الأردن", "العراق", "المغرب"];

type Step = "welcome" | "login" | "register";

async function firebaseSignIn(email: string, password: string) {
  if (!FIREBASE_API_KEY) throw new Error("no_key");
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, returnSecureToken: true }) }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "LOGIN_ERROR");
  return data;
}

async function firebaseSignUp(email: string, password: string) {
  if (!FIREBASE_API_KEY) throw new Error("no_key");
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, returnSecureToken: true }) }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "SIGNUP_ERROR");
  return data;
}

function mapFirebaseError(code: string): string {
  const map: Record<string, string> = {
    EMAIL_NOT_FOUND: "البريد الإلكتروني غير مسجّل",
    INVALID_PASSWORD: "كلمة المرور خاطئة",
    USER_DISABLED: "هذا الحساب موقوف",
    EMAIL_EXISTS: "البريد الإلكتروني مستخدم مسبقاً",
    WEAK_PASSWORD: "كلمة المرور قصيرة جداً (6 أحرف على الأقل)",
    INVALID_EMAIL: "البريد الإلكتروني غير صحيح",
    TOO_MANY_ATTEMPTS_TRY_LATER: "محاولات كثيرة، حاول لاحقاً",
  };
  return map[code] || "حدث خطأ، حاول مرة أخرى";
}

export default function AuthScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>("welcome");
  const [isLoading, setIsLoading] = useState(false);
  const [firebaseMode] = useState(!!FIREBASE_API_KEY);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({
    displayName: "", email: "", password: "",
    gender: "male" as "male" | "female",
    country: "السعودية", bio: "",
  });

  // ---- LOGIN ----
  const handleLogin = async () => {
    if (!loginForm.email.trim() || !loginForm.password.trim()) {
      return Alert.alert("خطأ", "أدخل البريد الإلكتروني وكلمة المرور");
    }
    setIsLoading(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      if (firebaseMode) {
        // Real Firebase Auth
        const fbData = await firebaseSignIn(loginForm.email, loginForm.password);
        const idToken = fbData.idToken;

        // Fetch user profile from API using Firebase token
        try {
          const profileRes = await api.postRaw("/auth/firebase", { idToken });
          await login(profileRes.user, profileRes.token);
        } catch {
          // Fall back: create minimal profile from Firebase data
          const mockUser = {
            id: fbData.localId, displayName: fbData.displayName || loginForm.email.split("@")[0],
            gender: "male", photos: [], interests: [], isVerified: true,
            isOnline: true, vipLevel: "none" as const, coins: 100,
            pearls: 0, diamonds: 0, level: 1, role: "user",
          };
          await login(mockUser, idToken);
        }
      } else {
        // Demo mode
        await new Promise(r => setTimeout(r, 800));
        const mockUser = {
          id: `demo_${Date.now()}`, displayName: loginForm.email.split("@")[0],
          gender: "male", photos: [], interests: [], isVerified: false,
          isOnline: true, vipLevel: "none" as const, coins: 100,
          pearls: 0, diamonds: 0, level: 1, role: "user",
        };
        await login(mockUser, `demo_${mockUser.id}`);
      }
      router.replace("/(tabs)");
    } catch (err: any) {
      const msg = err.message === "no_key" ? "وضع تجريبي — لا يحتاج بيانات حقيقية" : mapFirebaseError(err.message);
      Alert.alert("تعذّر تسجيل الدخول", msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ---- REGISTER ----
  const handleRegister = async () => {
    if (!regForm.displayName.trim()) return Alert.alert("خطأ", "أدخل اسمك الظاهر");
    if (firebaseMode && (!regForm.email.trim() || !regForm.password.trim())) {
      return Alert.alert("خطأ", "أدخل البريد الإلكتروني وكلمة المرور");
    }
    setIsLoading(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      let userId = `user_${Date.now()}`;
      let authToken = `demo_${userId}`;

      if (firebaseMode && regForm.email && regForm.password) {
        // Real Firebase signup
        const fbData = await firebaseSignUp(regForm.email, regForm.password);
        userId = fbData.localId;
        authToken = fbData.idToken;
      }

      // Save profile to API
      const profile = {
        id: userId,
        displayName: regForm.displayName,
        email: regForm.email,
        gender: regForm.gender,
        country: regForm.country,
        bio: regForm.bio,
        photos: [],
        interests: [],
        isVerified: firebaseMode,
        isOnline: true,
        vipLevel: "none" as const,
        coins: 100, pearls: 0, diamonds: 0, level: 1,
        role: "user",
      };

      try {
        await api.post("/auth/register", { ...profile, token: authToken });
      } catch {
        // Ignore — demo mode has no register endpoint
      }

      await login(profile, authToken);
      router.replace("/(tabs)");
    } catch (err: any) {
      const msg = mapFirebaseError(err.message);
      Alert.alert("تعذّر إنشاء الحساب", msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ---- WELCOME ----
  if (step === "welcome") {
    return (
      <LinearGradient colors={["#1A0033", "#0D0B14", "#1A0033"]} style={styles.welcome}>
        <View style={{ paddingTop: Platform.OS === "web" ? 67 : insets.top + 20, flex: 1 }}>
          <View style={styles.logoWrap}>
            <Text style={styles.logo}>💫</Text>
            <Text style={styles.appName}>نجيك</Text>
            <Text style={styles.tagline}>تعارف، تواصل، عيش لحظات لا تُنسى</Text>
          </View>

          {!firebaseMode && (
            <View style={styles.demoBanner}>
              <Feather name="info" size={14} color={Colors.accent} />
              <Text style={styles.demoBannerText}>وضع تجريبي — لا تحتاج بيانات حقيقية</Text>
            </View>
          )}

          <View style={styles.features}>
            {[
              { icon: "❤️", text: "تطابق مع أشخاص مميزين" },
              { icon: "🎙️", text: "غرف صوتية تفاعلية" },
              { icon: "📹", text: "بث مباشر احترافي" },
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
              <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.primaryBtnGrad}>
                <Text style={styles.primaryBtnText}>ابدأ الآن مجاناً</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep("login")}>
              <Text style={styles.secondaryBtnText}>لدي حساب — تسجيل دخول</Text>
            </TouchableOpacity>
            <Text style={styles.terms}>بالمتابعة أنت توافق على شروط الاستخدام وسياسة الخصوصية</Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  // ---- LOGIN FORM ----
  if (step === "login") {
    return (
      <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
            <TouchableOpacity onPress={() => setStep("welcome")} style={styles.backBtn}>
              <Feather name="chevron-right" size={20} color={Colors.primary} />
              <Text style={styles.backBtnText}>رجوع</Text>
            </TouchableOpacity>

            <Text style={styles.formTitle}>مرحباً بعودتك 👋</Text>
            <Text style={styles.formSubtitle}>
              {firebaseMode ? "سجّل دخولك بحسابك" : "أدخل أي بيانات (وضع تجريبي)"}
            </Text>

            <View style={styles.field}>
              <Text style={styles.label}>البريد الإلكتروني</Text>
              <TextInput
                style={styles.input}
                placeholder={firebaseMode ? "example@email.com" : "أي بريد تجريبي"}
                placeholderTextColor={Colors.dark.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                value={loginForm.email}
                onChangeText={t => setLoginForm(f => ({ ...f, email: t }))}
                textAlign="right"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>كلمة المرور</Text>
              <TextInput
                style={styles.input}
                placeholder={firebaseMode ? "كلمة المرور" : "أي كلمة مرور"}
                placeholderTextColor={Colors.dark.textMuted}
                secureTextEntry
                value={loginForm.password}
                onChangeText={t => setLoginForm(f => ({ ...f, password: t }))}
                textAlign="right"
              />
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleLogin} disabled={isLoading}>
              <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.submitBtnGrad}>
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>تسجيل الدخول</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setStep("register")} style={styles.switchLink}>
              <Text style={styles.switchLinkText}>ليس لديك حساب؟ <Text style={{ color: Colors.primary }}>أنشئ حساباً</Text></Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  // ---- REGISTER FORM ----
  return (
    <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => setStep("welcome")} style={styles.backBtn}>
            <Feather name="chevron-right" size={20} color={Colors.primary} />
            <Text style={styles.backBtnText}>رجوع</Text>
          </TouchableOpacity>

          <Text style={styles.formTitle}>أنشئ حسابك ✨</Text>
          <Text style={styles.formSubtitle}>
            {firebaseMode ? "سجّل بيانات حقيقية" : "أدخل اسمك وابدأ فوراً (وضع تجريبي)"}
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>الاسم الظاهر *</Text>
            <TextInput
              style={styles.input} placeholder="أدخل اسمك"
              placeholderTextColor={Colors.dark.textMuted}
              value={regForm.displayName}
              onChangeText={t => setRegForm(f => ({ ...f, displayName: t }))}
              textAlign="right"
            />
          </View>

          {firebaseMode && (
            <>
              <View style={styles.field}>
                <Text style={styles.label}>البريد الإلكتروني *</Text>
                <TextInput
                  style={styles.input} placeholder="example@email.com"
                  placeholderTextColor={Colors.dark.textMuted}
                  keyboardType="email-address" autoCapitalize="none"
                  value={regForm.email}
                  onChangeText={t => setRegForm(f => ({ ...f, email: t }))}
                  textAlign="right"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>كلمة المرور * (6 أحرف على الأقل)</Text>
                <TextInput
                  style={styles.input} placeholder="••••••••"
                  placeholderTextColor={Colors.dark.textMuted}
                  secureTextEntry
                  value={regForm.password}
                  onChangeText={t => setRegForm(f => ({ ...f, password: t }))}
                  textAlign="right"
                />
              </View>
            </>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>الجنس</Text>
            <View style={styles.genderRow}>
              {(["male", "female"] as const).map(g => (
                <TouchableOpacity
                  key={g}
                  style={[styles.genderBtn, regForm.gender === g && styles.genderBtnActive]}
                  onPress={() => setRegForm(f => ({ ...f, gender: g }))}
                >
                  <Text style={[styles.genderBtnText, regForm.gender === g && styles.genderBtnTextActive]}>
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
                  style={[styles.countryBtn, regForm.country === c && styles.countryBtnActive]}
                  onPress={() => setRegForm(f => ({ ...f, country: c }))}
                >
                  <Text style={[styles.countryText, regForm.country === c && styles.countryTextActive]}>{c}</Text>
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
              multiline numberOfLines={3}
              value={regForm.bio}
              onChangeText={t => setRegForm(f => ({ ...f, bio: t }))}
              textAlign="right"
            />
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleRegister} disabled={isLoading}>
            <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.submitBtnGrad}>
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitBtnText}>إنشاء الحساب</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setStep("login")} style={styles.switchLink}>
            <Text style={styles.switchLinkText}>لديك حساب؟ <Text style={{ color: Colors.primary }}>سجّل دخولك</Text></Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  welcome: { flex: 1 },
  logoWrap: { alignItems: "center", paddingVertical: 30 },
  logo: { fontSize: 64, marginBottom: 8 },
  appName: { fontSize: 42, fontWeight: "900", color: Colors.primary, letterSpacing: 2 },
  tagline: { color: Colors.dark.textSecondary, fontSize: 15, marginTop: 6, textAlign: "center" },
  demoBanner: {
    flexDirection: "row-reverse", alignItems: "center", gap: 6,
    backgroundColor: Colors.accent + "22", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 8, marginHorizontal: 24, marginBottom: 8,
    borderWidth: 1, borderColor: Colors.accent + "44",
  },
  demoBannerText: { color: Colors.accent, fontSize: 12, fontWeight: "600" },
  features: { paddingHorizontal: 30, gap: 14, marginBottom: 24 },
  feature: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  featureIcon: { fontSize: 24 },
  featureText: { color: Colors.dark.text, fontSize: 15 },
  buttons: { paddingHorizontal: 24, gap: 12, paddingBottom: 40 },
  primaryBtn: { borderRadius: 28, overflow: "hidden" },
  primaryBtnGrad: { paddingVertical: 16, alignItems: "center" },
  primaryBtnText: { color: "#fff", fontSize: 18, fontWeight: "800" },
  secondaryBtn: { paddingVertical: 14, alignItems: "center", borderWidth: 1, borderColor: Colors.dark.border, borderRadius: 28 },
  secondaryBtnText: { color: Colors.dark.textSecondary, fontSize: 15 },
  terms: { color: Colors.dark.textMuted, fontSize: 11, textAlign: "center", marginTop: 4 },

  container: { flex: 1, backgroundColor: Colors.dark.background },
  form: { paddingHorizontal: 24, paddingBottom: 60 },
  backBtn: { flexDirection: "row-reverse", alignItems: "center", gap: 4, marginBottom: 24, marginTop: 8 },
  backBtnText: { color: Colors.primary, fontSize: 15 },
  formTitle: { color: Colors.dark.text, fontSize: 26, fontWeight: "800", textAlign: "right", marginBottom: 4 },
  formSubtitle: { color: Colors.dark.textSecondary, fontSize: 14, textAlign: "right", marginBottom: 24 },

  field: { marginBottom: 18 },
  label: { color: Colors.dark.textSecondary, fontSize: 13, marginBottom: 8, textAlign: "right" },
  input: {
    backgroundColor: Colors.dark.surface, borderRadius: 14, paddingHorizontal: 16,
    paddingVertical: 13, color: Colors.dark.text, fontSize: 15,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  bioInput: { height: 90, textAlignVertical: "top", paddingTop: 12 },

  genderRow: { flexDirection: "row-reverse", gap: 10 },
  genderBtn: { flex: 1, paddingVertical: 12, borderRadius: 14, backgroundColor: Colors.dark.surface, alignItems: "center", borderWidth: 1, borderColor: Colors.dark.border },
  genderBtnActive: { backgroundColor: Colors.primary + "22", borderColor: Colors.primary },
  genderBtnText: { color: Colors.dark.textSecondary, fontSize: 15 },
  genderBtnTextActive: { color: Colors.primary, fontWeight: "700" },

  countryScroll: { marginHorizontal: -24, paddingHorizontal: 24 },
  countryBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.dark.surface, marginLeft: 8, borderWidth: 1, borderColor: Colors.dark.border },
  countryBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  countryText: { color: Colors.dark.textSecondary, fontSize: 13 },
  countryTextActive: { color: "#fff", fontWeight: "700" },

  submitBtn: { borderRadius: 28, overflow: "hidden", marginTop: 8 },
  submitBtnGrad: { paddingVertical: 16, alignItems: "center" },
  submitBtnText: { color: "#fff", fontSize: 17, fontWeight: "800" },

  switchLink: { marginTop: 16, alignItems: "center" },
  switchLinkText: { color: Colors.dark.textSecondary, fontSize: 14 },
});
