import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { apiEndpoint } from "../../libs/config";
import { fetchReadiness } from "../../libs/validation/readiness";
import { colors, spacing } from "../../libs/design-tokens";
import Account from "./Account";
import GuestAccount from "./GuestAccount";

const sections = {
  Customer: "Service search and reservations are planned.",
  Provider: "Resource schedules and service queues are planned.",
  Administrator: "Tenant administration and policy review are planned.",
};

export default function App() {
  const [section, setSection] = useState<keyof typeof sections>("Customer");
  const [message, setMessage] = useState("Checking service connection…");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    const configured = process.env.EXPO_PUBLIC_API_ORIGIN;
    async function check() {
      try {
        if (!configured) throw new Error("Missing origin");
        const result = await fetchReadiness(
          new URL("/ready", apiEndpoint(configured)).href,
        );
        if (current)
          setMessage(
            result.status === "ready"
              ? result.database === "reachable"
                ? "API connected. Database connection verified."
                : "API connected. Database is unconfigured."
              : "Service unavailable. The configured database could not be reached.",
          );
      } catch {
        if (current)
          setMessage(
            configured
              ? "Service connection could not be verified."
              : "Set EXPO_PUBLIC_API_ORIGIN to connect.",
          );
      }
    }
    void check();
    return () => {
      current = false;
    };
  }, [attempt]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>
        Slot Booking
      </Text>
      <Text accessibilityLiveRegion="polite" style={styles.body}>
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        style={styles.control}
        onPress={() => {
          setMessage("Checking service connection…");
          setAttempt(attempt + 1);
        }}
      >
        <Text style={styles.link}>Check connection</Text>
      </Pressable>
      <View style={styles.navigation}>
        {(Object.keys(sections) as (keyof typeof sections)[]).map((key) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: key === section }}
            onPress={() => setSection(key)}
            style={styles.control}
          >
            <Text style={styles.link}>{key}</Text>
          </Pressable>
        ))}
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {section}
      </Text>
      <Text style={styles.body}>{sections[section]}</Text>
      <Account />
      <GuestAccount />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.paper },
  content: { padding: spacing.large, paddingTop: 56 },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: "700",
    marginBottom: spacing.small,
  },
  body: { color: colors.muted, fontSize: 16, marginBottom: spacing.small },
  navigation: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: spacing.large,
  },
  control: { minHeight: 48, padding: spacing.small, justifyContent: "center" },
  link: { color: colors.accent, fontSize: 16, fontWeight: "600" },
});
