import { useEffect, useRef, useState } from "react";
import { AppState, Pressable, Text, TextInput, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import { trustedOidcUrl } from "../../libs/config/oidc";
import { apiEndpoint } from "../../libs/config";
import {
  boundGuestToken,
  guestCredential,
  guestIdentity,
  guestReceipt,
} from "../../libs/validation/guest";
import { colors, spacing } from "../../libs/design-tokens";

const storageKey = "slot.guest-session";
const storageOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
const localTenant = process.env.EXPO_PUBLIC_GUEST_TENANT_ID;
const apiOrigin = process.env.EXPO_PUBLIC_API_ORIGIN;

async function request(
  path: string,
  data?: unknown,
  token?: string,
  method = data === undefined ? "GET" : "POST",
) {
  if (!localTenant || !/^[0-9a-f-]{36}$/i.test(localTenant) || !apiOrigin)
    throw new Error("Missing guest verification configuration");
  const origin = trustedOidcUrl(
    apiEndpoint(apiOrigin),
    __DEV__ && process.env.EXPO_PUBLIC_GUEST_LOOPBACK_HTTP === "true",
  );
  const url = new URL(`/v1/tenants/${localTenant}/guest/${path}`, origin);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(url.href, {
      method,
      headers: {
        ...(data === undefined ? {} : { "content-type": "application/json" }),
        ...(token ? { authorization: "Bearer " + token } : {}),
      },
      body: data === undefined ? undefined : JSON.stringify(data),
      signal: controller.signal,
      redirect: "error",
    });
    if (response.redirected) throw new Error("Unexpected redirect");
    if (!response.ok)
      return { ok: false, status: response.status, data: undefined };
    const result: unknown =
      response.status === 204 ? null : await response.json();
    return { ok: true, status: response.status, data: result };
  } finally {
    clearTimeout(timeout);
  }
}

async function savedToken() {
  const saved = await SecureStore.getItemAsync(storageKey, storageOptions);
  if (!saved) return undefined;
  const token = boundGuestToken(
    saved,
    apiOrigin + "|" + localTenant,
    Date.now(),
  );
  if (token) return token;
  await SecureStore.deleteItemAsync(storageKey, storageOptions);
}

export default function GuestAccount() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState(
    "Verify your email to start a guest session.",
  );
  const [working, setWorking] = useState(false);
  const [active, setActive] = useState(false);
  const [flow, setFlow] = useState<{
    id: string;
    destination: string;
    resendAt: number;
  }>();
  const [now, setNow] = useState(Date.now());
  const busy = useRef(false);

  const resendAt = flow?.resendAt;
  useEffect(() => {
    if (!resendAt || resendAt <= Date.now()) return;
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= resendAt) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendAt]);

  useEffect(() => {
    if (!localTenant) return;
    async function restore() {
      if (busy.current) return;
      busy.current = true;
      setWorking(true);
      try {
        const credential = await savedToken();
        if (credential) {
          const result = await request("session", undefined, credential);
          if (result.status === 401)
            await SecureStore.deleteItemAsync(storageKey, storageOptions);
          setActive(guestIdentity(result.data));
          setMessage(
            guestIdentity(result.data)
              ? "Email verified. Limited guest session active."
              : "Guest session is unavailable. Verify your email again.",
          );
        } else {
          setActive(false);
        }
      } catch {
        setActive(false);
        setMessage(
          "Could not check guest session. Try again after reconnecting.",
        );
      } finally {
        busy.current = false;
        setWorking(false);
      }
    }
    void restore();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void restore();
    });
    return () => subscription.remove();
  }, []);

  if (!localTenant) return null;

  async function act(action: "request" | "resend" | "verify" | "end") {
    if (busy.current) return;
    busy.current = true;
    setWorking(true);
    try {
      if (action === "end") {
        const credential = await savedToken();
        if (
          credential &&
          !(await request("session", undefined, credential, "DELETE")).ok
        ) {
          throw new Error("Revocation unconfirmed");
        }
        await SecureStore.deleteItemAsync(storageKey, storageOptions);
        setActive(false);
        setMessage("Guest session ended.");
        return;
      }
      if (action === "verify" && flow) {
        const result = await request("verify", {
          destination: flow.destination,
          challengeId: flow.id,
          otp: code,
        });
        setCode("");
        if (!guestCredential(result.data)) {
          setMessage(
            "Verification did not succeed. Check the code and try again.",
          );
          return;
        }
        await SecureStore.setItemAsync(
          storageKey,
          JSON.stringify({
            binding: apiOrigin + "|" + localTenant,
            credential: result.data,
          }),
          storageOptions,
        );
        setFlow(undefined);
        setActive(true);
        setMessage("Email verified. Limited guest session active.");
        return;
      }
      const destination = action === "resend" ? flow?.destination : email;
      if (!destination) return;
      const result =
        action === "resend" && flow
          ? await request("challenges/resend", {
              destination,
              challengeId: flow.id,
            })
          : await request("challenges", {
              destination,
              channel: "email",
              purpose: "guest",
            });
      if (!guestReceipt(result.data)) {
        setMessage(
          "Could not request a code. Check your email and connection.",
        );
        return;
      }
      setCode("");
      setFlow({
        id: result.data.challengeId,
        destination,
        resendAt: Date.now() + result.data.resendAfterSeconds * 1000,
      });
      setMessage("If a code can be sent, check your email.");
    } catch {
      setMessage(
        action === "end"
          ? "Could not confirm sign-out. Reconnect and try again."
          : "Guest verification is unavailable.",
      );
    } finally {
      busy.current = false;
      setWorking(false);
    }
  }

  const control = { minHeight: 44, paddingVertical: spacing.small };
  const input = {
    minHeight: 44,
    borderWidth: 1,
    paddingHorizontal: spacing.small,
    color: colors.ink,
  };
  return (
    <View>
      <Text
        accessibilityRole="header"
        style={{ color: colors.ink, fontWeight: "700" }}
      >
        Guest verification
      </Text>
      <Text accessibilityLiveRegion="polite" style={{ color: colors.ink }}>
        {message}
      </Text>
      {!active && (
        <>
          <TextInput
            accessibilityLabel="Email address"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            style={input}
            value={email}
            onChangeText={setEmail}
            maxLength={254}
          />
          <Pressable
            accessibilityRole="button"
            style={control}
            disabled={working}
            onPress={() => {
              void act("request");
            }}
          >
            <Text style={{ color: colors.accent }}>Send code</Text>
          </Pressable>
          {flow && (
            <>
              <TextInput
                accessibilityLabel="Six-digit code"
                keyboardType="number-pad"
                autoComplete="one-time-code"
                style={input}
                value={code}
                onChangeText={setCode}
                maxLength={6}
              />
              <Pressable
                accessibilityRole="button"
                style={control}
                disabled={working || !/^\d{6}$/.test(code)}
                onPress={() => {
                  void act("verify");
                }}
              >
                <Text style={{ color: colors.accent }}>Verify code</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                style={control}
                disabled={working || flow.resendAt > now}
                onPress={() => {
                  void act("resend");
                }}
              >
                <Text style={{ color: colors.accent }}>
                  {flow.resendAt > now
                    ? `Resend in ${Math.ceil((flow.resendAt - now) / 1000)} seconds`
                    : "Resend code"}
                </Text>
              </Pressable>
            </>
          )}
        </>
      )}
      <Pressable
        accessibilityRole="button"
        style={control}
        disabled={working}
        onPress={() => {
          void act("end");
        }}
      >
        <Text style={{ color: colors.accent }}>End guest session</Text>
      </Pressable>
    </View>
  );
}
