import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "@/constants/colors";
import { InterstitialAd } from "@/components/InterstitialAd";

const SPLASH_AD_KEY = "@splash_ad_last_shown";

export default function TabLayout() {
  const isWeb = Platform.OS === "web";
  const [showSplashAd, setShowSplashAd] = useState(false);

  useEffect(() => {
    const checkSplashAd = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const lastShown = await AsyncStorage.getItem(SPLASH_AD_KEY);
        if (lastShown !== today) {
          setTimeout(() => setShowSplashAd(true), 1500);
          await AsyncStorage.setItem(SPLASH_AD_KEY, today);
        }
      } catch {}
    };
    checkSplashAd();
  }, []);

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.dark.tint,
          tabBarInactiveTintColor: Colors.dark.tabIconDefault,
          headerShown: false,
          tabBarStyle: {
            backgroundColor: Colors.dark.surface,
            borderTopWidth: 1,
            borderTopColor: Colors.dark.border,
            elevation: 0,
            height: isWeb ? 84 : 60,
          },
          tabBarLabelStyle: { fontSize: 10, marginBottom: 2 },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "اكتشف",
            tabBarIcon: ({ color }) => <Feather name="heart" size={22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="matches"
          options={{
            title: "تطابق",
            tabBarIcon: ({ color }) => <Feather name="message-circle" size={22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="rooms"
          options={{
            title: "غرف",
            tabBarIcon: ({ color }) => <Feather name="mic" size={22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="live"
          options={{
            title: "بث",
            tabBarIcon: ({ color }) => <Feather name="video" size={22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "أنا",
            tabBarIcon: ({ color }) => <Feather name="user" size={22} color={color} />,
          }}
        />
      </Tabs>

      {/* Splash interstitial ad — shown once per day */}
      <InterstitialAd
        visible={showSplashAd}
        type="fullscreen"
        showSkipAfter={5}
        onClose={() => setShowSplashAd(false)}
      />
    </>
  );
}
