import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { theme } from "../../constants/theme";
import { API_BASE_URL } from "../../utils/api";
import { getToken, hardLogout } from "../../utils/auth";

type ParkingSpot = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  is_active: boolean | number;
};

export default function AdminScreen() {
  const [spots, setSpots] = useState<ParkingSpot[]>([]);

  const loadSpots = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/spots`);
      const data = await res.json();
      setSpots(data);
    } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSpots();
    }, [loadSpots]),
  );

  async function logout() {
    await hardLogout();
    router.replace("/login");
  }

  async function toggleSpot(spotId: number) {
    try {
      const token = await getToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/spots/${spotId}/toggle`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        Alert.alert("Błąd", data?.error ?? "Nie udało się zmienić statusu.");
        return;
      }

      await loadSpots();
    } catch {
      Alert.alert("Błąd", "Nie mogę połączyć się z serwerem.");
    }
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.pageBg,
        paddingTop: (StatusBar.currentHeight ?? 0) + 18,
        paddingHorizontal: 16,
      }}
    >
      {/* nagłówek */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ gap: 2 }}>
          <Text
            style={{
              fontSize: 34,
              fontWeight: "900",
              color: theme.colors.text,
            }}
          >
            Panel admina
          </Text>
          <Text style={{ color: theme.colors.muted, fontWeight: "700" }}>
            Blokowanie / odblokowywanie miejsc
          </Text>
        </View>

        <TouchableOpacity
          onPress={logout}
          style={{
            backgroundColor: theme.colors.red,
            borderWidth: 2,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.button,
            paddingVertical: 12,
            paddingHorizontal: 18,
          }}
        >
          <Text style={{ color: theme.colors.text, fontWeight: "900" }}>
            Wyloguj
          </Text>
        </TouchableOpacity>
      </View>

      {/* lista */}
      <FlatList
        style={{ marginTop: 14 }}
        data={spots}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 18, gap: 12 }}
        renderItem={({ item }) => {
          const isActive = item.is_active === true || item.is_active === 1;

          return (
            <View
              style={{
                backgroundColor: theme.colors.panelBg,
                borderWidth: 2,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.card,
                padding: 16,
                gap: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "900",
                  color: theme.colors.text,
                }}
              >
                #{item.id} — {item.name}
              </Text>

              <Text style={{ fontWeight: "900", color: theme.colors.text }}>
                Aktywne: {isActive ? "TAK" : "NIE"}
              </Text>

              <TouchableOpacity
                onPress={() => toggleSpot(item.id)}
                style={{
                  backgroundColor: isActive
                    ? theme.colors.red
                    : theme.colors.blue,
                  borderWidth: 2,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.button,
                  paddingVertical: 16,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ color: "white", fontWeight: "900", fontSize: 18 }}
                >
                  {isActive ? "Zablokuj" : "Odblokuj"}
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}
