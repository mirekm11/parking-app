import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { theme } from "../constants/theme";
import { API_BASE_URL } from "../utils/api";
import { saveAuth } from "../utils/auth";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function onLogin() {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Błąd", "Wpisz login i hasło.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        Alert.alert(
          "Błąd logowania",
          data?.error ?? "Nie udało się zalogować.",
        );
        return;
      }

      await saveAuth(data.token, data.role);

      if (data.role === "admin") router.replace("/admin");
      else router.replace("/(tabs)");
    } catch {
      Alert.alert("Błąd", "Nie mogę połączyć się z serwerem.");
    }
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.pageBg,
        paddingTop: (StatusBar.currentHeight ?? 0) + 24,
        paddingHorizontal: 18,
      }}
    >
      <Text
        style={{ fontSize: 34, fontWeight: "900", color: theme.colors.text }}
      >
        Logowanie
      </Text>

      <View
        style={{
          marginTop: 14,
          backgroundColor: theme.colors.panelBg,
          borderWidth: 2,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.card,
          padding: 16,
          gap: 10,
        }}
      >
        <Text
          style={{ fontSize: 22, fontWeight: "900", color: theme.colors.text }}
        >
          Zaloguj się
        </Text>

        <Text style={{ fontWeight: "800", color: theme.colors.text }}>
          Login
        </Text>
        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="Wpisz login"
          autoCapitalize="none"
          style={{
            backgroundColor: theme.colors.pageBg,
            borderWidth: 2,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.input,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 16,
          }}
        />

        <Text style={{ fontWeight: "800", color: theme.colors.text }}>
          Hasło
        </Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Wpisz hasło"
          secureTextEntry
          autoCapitalize="none"
          style={{
            backgroundColor: theme.colors.pageBg,
            borderWidth: 2,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.input,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 16,
          }}
        />

        <TouchableOpacity
          onPress={onLogin}
          style={{
            marginTop: 6,
            backgroundColor: theme.colors.blue,
            borderWidth: 2,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.button,
            paddingVertical: 16,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "900", fontSize: 18 }}>
            Zaloguj
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/register")}
          style={{
            backgroundColor: theme.colors.red,
            borderWidth: 2,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.button,
            paddingVertical: 16,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "900", fontSize: 18 }}>
            Załóż konto (rejestracja)
          </Text>
        </TouchableOpacity>

        <Text style={{ marginTop: 6, color: theme.colors.muted }}>
          Test: admin/admin (panel admina)
        </Text>
      </View>
    </View>
  );
}
