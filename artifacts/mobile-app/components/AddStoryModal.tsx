/**
 * AddStoryModal — lets users pick/enter a photo URL and post a story.
 * In production: replace URL input with camera/gallery picker.
 */

import React, { useState } from "react";
import {
  ActivityIndicator, Image, Modal, StyleSheet, Text,
  TextInput, TouchableOpacity, View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";

interface AddStoryModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { mediaUrl: string; mediaType: "image" | "video"; caption?: string }) => Promise<void>;
}

const SAMPLE_IMAGES = [
  "https://picsum.photos/400/700?random=301",
  "https://picsum.photos/400/700?random=302",
  "https://picsum.photos/400/700?random=303",
  "https://picsum.photos/400/700?random=304",
  "https://picsum.photos/400/700?random=305",
  "https://picsum.photos/400/700?random=306",
];

export const AddStoryModal: React.FC<AddStoryModalProps> = ({ visible, onClose, onSubmit }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePost = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      await onSubmit({ mediaUrl: selected, mediaType: "image", caption: caption.trim() || undefined });
      setSelected(null);
      setCaption("");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={22} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.title}>قصة جديدة 📸</Text>
            <View style={{ width: 22 }} />
          </View>

          {/* Preview */}
          {selected ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: selected }} style={styles.preview} resizeMode="cover" />
              <TouchableOpacity style={styles.changeBtn} onPress={() => setSelected(null)}>
                <Text style={styles.changeBtnText}>تغيير</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.pickSection}>
              <Text style={styles.pickLabel}>اختر صورة</Text>
              <View style={styles.imageGrid}>
                {SAMPLE_IMAGES.map(url => (
                  <TouchableOpacity key={url} onPress={() => setSelected(url)} style={styles.imageThumbWrap}>
                    <Image source={{ uri: url }} style={styles.imageThumb} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Caption */}
          <View style={styles.captionWrap}>
            <TextInput
              style={styles.captionInput}
              value={caption}
              onChangeText={setCaption}
              placeholder="أضف وصفاً للقصة..."
              placeholderTextColor={Colors.dark.textMuted}
              maxLength={120}
              textAlign="right"
              dir="rtl"
              multiline
            />
            <Text style={styles.captionCount}>{caption.length}/120</Text>
          </View>

          {/* Post button */}
          <TouchableOpacity
            style={[styles.postBtn, (!selected || loading) && styles.postBtnDisabled]}
            onPress={handlePost}
            disabled={!selected || loading}
          >
            <LinearGradient
              colors={[Colors.primary, Colors.secondary]}
              style={styles.postBtnGrad}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.postBtnText}>نشر القصة ✨</Text>
              }
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  sheet: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: 40 },
  handle: { width: 40, height: 4, backgroundColor: Colors.dark.border, borderRadius: 2, alignSelf: "center", marginTop: 10, marginBottom: 8 },
  header: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 },
  title: { color: Colors.dark.text, fontSize: 17, fontWeight: "700" },

  pickSection: { paddingHorizontal: 16 },
  pickLabel: { color: Colors.dark.textSecondary, fontSize: 13, marginBottom: 10, textAlign: "right" },
  imageGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 6 },
  imageThumbWrap: { width: "30%", aspectRatio: 0.7, borderRadius: 12, overflow: "hidden", borderWidth: 2, borderColor: "transparent" },
  imageThumb: { width: "100%", height: "100%" },

  previewWrap: { alignSelf: "center", width: 200, aspectRatio: 0.6, borderRadius: 20, overflow: "hidden", marginVertical: 10 },
  preview: { width: "100%", height: "100%" },
  changeBtn: { position: "absolute", bottom: 10, alignSelf: "center", backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 6 },
  changeBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },

  captionWrap: { marginHorizontal: 16, marginTop: 12, marginBottom: 4 },
  captionInput: { backgroundColor: Colors.dark.surfaceAlt, borderRadius: 16, padding: 14, color: Colors.dark.text, fontSize: 14, minHeight: 60, borderWidth: 1, borderColor: Colors.dark.border },
  captionCount: { color: Colors.dark.textMuted, fontSize: 11, textAlign: "left", marginTop: 4 },

  postBtn: { marginHorizontal: 16, marginTop: 12, borderRadius: 20, overflow: "hidden" },
  postBtnDisabled: { opacity: 0.4 },
  postBtnGrad: { paddingVertical: 14, alignItems: "center" },
  postBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
