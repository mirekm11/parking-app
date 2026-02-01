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

export default function RegisterScreen() {
  const [username, setUsername] = useState("");
  const [password1, setPassword1] = useState("");
  const [password2, setPassword2] = useState("");

  async function onRegister() {
    if (!username.trim() || !password1.trim() || !password2.trim()) {
      Alert.alert("Błąd", "Uzupełnij wszystkie pola.");
      return;
    }
    if (password1 !== password2) {
      Alert.alert("Błąd", "Hasła muszą być takie same.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password: password1 }),
      });

      const data = await res.json();

      if (!res.ok) {
        Alert.alert(
          "Błąd rejestracji",
          data?.error ?? "Nie udało się zarejestrować.",
        );
        return;
      }

      await saveAuth(data.token, data.role);
      router.replace("/(tabs)");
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
        Rejestracja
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
          Załóż konto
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
          value={password1}
          onChangeText={setPassword1}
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

        <Text style={{ fontWeight: "800", color: theme.colors.text }}>
          Powtórz hasło
        </Text>
        <TextInput
          value={password2}
          onChangeText={setPassword2}
          placeholder="Powtórz hasło"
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
          onPress={onRegister}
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
            Zarejestruj
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.replace("/login")}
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
            Wróć do logowania
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
