import { Tabs } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { COLORS } from "@/theme/colors";

const ICON_SIZE = 20;

function CryptoIcon({ focused }: { focused: boolean }) {
  return (
    <Text style={[styles.icon, focused && styles.iconActive]}>{"₿"}</Text>
  );
}

function AiIcon({ focused }: { focused: boolean }) {
  return (
    <Text style={[styles.icon, focused && styles.iconActive]}>{"✦"}</Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="crypto"
        options={{
          title: "Crypto",
          tabBarIcon: ({ focused }) => <CryptoIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="ai"
        options={{
          title: "AI",
          tabBarIcon: ({ focused }) => <AiIcon focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.background,
    borderTopColor: COLORS.surfaceLight,
    borderTopWidth: 1,
    paddingTop: 4,
    height: 80,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  icon: {
    fontSize: ICON_SIZE,
    color: COLORS.textMuted,
  },
  iconActive: {
    color: COLORS.primary,
  },
});
