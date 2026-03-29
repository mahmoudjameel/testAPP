import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const INTERESTS_LIST = [
  "سفر", "موسيقى", "رياضة", "طبخ", "قراءة", "تقنية", "فن", "تصوير",
  "ألعاب", "أفلام", "مسلسلات", "طبيعة", "يوغا", "سباحة", "كرة قدم",
];

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const [form, setForm] = useState({
    displayName: user?.displayName || "",
    bio: user?.bio || "",
    country: user?.country || "",
    interests: user?.interests || [] as string[],
  });

  const toggleInterest = (interest: string) => {
    setForm(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest].slice(0, 10),
    }));
  };

  const handleSave = () => {
    updateUser({
      displayName: form.displayName,
      bio: form.bio,
      country: form.country,
      interests: form.interests,
    });
    Alert.alert("تم الحفظ ✅", "تم تحديث ملفك الشخصي");
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>حفظ</Text>
        </TouchableOpacity>
        <Text style={styles.title}>تعديل الملف</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={styles.field}>
          <Text style={styles.label}>الاسم الظاهر</Text>
          <TextInput
            style={styles.input}
            value={form.displayName}
            onChangeText={t => setForm(f => ({ ...f, displayName: t }))}
            placeholder="اسمك"
            placeholderTextColor={Colors.dark.textMuted}
            textAlign="right"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>نبذة عنك</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={form.bio}
            onChangeText={t => setForm(f => ({ ...f, bio: t }))}
            placeholder="اكتب شيئاً عن نفسك..."
            placeholderTextColor={Colors.dark.textMuted}
            textAlign="right"
            textAlignVertical="top"
            multiline
            numberOfLines={4}
            maxLength={300}
          />
          <Text style={styles.charCount}>{form.bio.length}/300</Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>الاهتمامات (اختر حتى 10)</Text>
          <View style={styles.interests}>
            {INTERESTS_LIST.map(interest => (
              <TouchableOpacity
                key={interest}
                style={[
                  styles.interestTag,
                  form.interests.includes(interest) && styles.interestTagActive,
                ]}
                onPress={() => toggleInterest(interest)}
              >
                <Text style={[
                  styles.interestText,
                  form.interests.includes(interest) && styles.interestTextActive,
                ]}>
                  {interest}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  title: { color: Colors.dark.text, fontSize: 18, fontWeight: "700" },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 6 },
  saveBtnText: { color: "#fff", fontWeight: "700" },
  form: { padding: 20 },
  field: { marginBottom: 24 },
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
  bioInput: { height: 120 },
  charCount: { color: Colors.dark.textMuted, fontSize: 12, textAlign: "left", marginTop: 4 },
  interests: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  interestTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  interestTagActive: { backgroundColor: Colors.primary + "22", borderColor: Colors.primary },
  interestText: { color: Colors.dark.textSecondary, fontSize: 14 },
  interestTextActive: { color: Colors.primary, fontWeight: "600" },
});
