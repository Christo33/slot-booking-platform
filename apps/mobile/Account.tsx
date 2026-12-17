import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, Text, View } from "react-native";
import {
  endNativeLogin,
  nativeIdentity,
  startNativeLogin,
} from "./native-auth";
import { colors } from "../../libs/design-tokens";

export default function Account() {
  const working = useRef(false);
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [message, setMessage] = useState(
    "Sign in through the identity provider.",
  );
  const act = useCallback(async (action: "check" | "login" | "logout") => {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    try {
      if (action === "logout") {
        setSignedIn(false);
        await endNativeLogin();
        setMessage("Signed out.");
        return;
      }
      if (action === "login" && !(await startNativeLogin())) {
        setMessage("Sign-in cancelled.");
        return;
      }
      const valid = !!(await nativeIdentity());
      setSignedIn(valid);
      setMessage(
        valid
          ? "Signed in. Workspace access is managed separately."
          : "Sign in through the identity provider.",
      );
    } catch {
      setSignedIn(false);
      setMessage(
        action === "logout"
          ? "Sign-out could not be fully confirmed."
          : "Account verification failed. Check the connection and try again.",
      );
    } finally {
      working.current = false;
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    void act("check");
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void act("check");
    });
    return () => subscription.remove();
  }, [act]);
  return (
    <View>
      <Text
        accessibilityRole="header"
        style={{ color: colors.ink, fontWeight: "700" }}
      >
        Account
      </Text>
      <Text accessibilityLiveRegion="polite" style={{ color: colors.ink }}>
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        style={{ minHeight: 48 }}
        onPress={() => {
          void act(signedIn ? "logout" : "login");
        }}
      >
        <Text style={{ color: colors.accent }}>
          {signedIn ? "Sign out" : "Sign in"}
        </Text>
      </Pressable>
      {!signedIn && process.env.EXPO_PUBLIC_AUTH_ISSUER && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          style={{ minHeight: 48 }}
          onPress={() => {
            void act("logout");
          }}
        >
          <Text style={{ color: colors.accent }}>Clear account session</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        style={{ minHeight: 48 }}
        onPress={() => {
          void act("check");
        }}
      >
        <Text style={{ color: colors.accent }}>Check account</Text>
      </Pressable>
    </View>
  );
}
