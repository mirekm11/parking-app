import { Stack, router, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { getRole, getToken } from "../utils/auth";

export default function RootLayout() {
  const segments = useSegments();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const run = async () => {
      const token = await getToken();
      const role = await getRole();
      const first = segments[0];

      if (!token) {
        if (first !== "login" && first !== "register") {
          router.replace("/login");
        }
        setChecking(false);
        return;
      }

      if (role === "admin") {
        if (first !== "admin") router.replace("/admin");
      } else {
        if (first !== "(tabs)") router.replace("/(tabs)");
      }

      setChecking(false);
    };

    run();
  }, [segments]);

  if (checking) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
