import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import Colors from "@/constants/colors";

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  rightElement?: React.ReactNode;
  leftElement?: React.ReactNode;
  transparent?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showBack = false,
  rightElement,
  leftElement,
  transparent = false,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Platform.OS === "web" ? 67 : insets.top },
        transparent && styles.transparent,
      ]}
    >
      <View style={styles.content}>
        <View style={styles.side}>
          {leftElement || (showBack && (
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Feather name="chevron-left" size={24} color={Colors.dark.text} />
            </TouchableOpacity>
          ))}
        </View>
        {title && <Text style={styles.title}>{title}</Text>}
        <View style={styles.side}>{rightElement}</View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  transparent: { backgroundColor: "transparent", borderBottomWidth: 0 },
  content: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    color: Colors.dark.text,
    fontSize: 18,
    fontWeight: "700",
  },
  side: { width: 44, alignItems: "center" },
  backBtn: { padding: 4 },
});
