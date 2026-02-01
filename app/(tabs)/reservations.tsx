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

type Reservation = {
  id: number;
  spot_id: number;
  start_time: string;
  end_time: string;
  status: string;
  payment_status: "paid" | "unpaid" | string;
};

type ParkingSpot = {
  id: number;
  name: string;
};

export default function ReservationsScreen() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [spotNameById, setSpotNameById] = useState<Record<number, string>>({});

  const loadAll = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      //rezerwacje (wymaga tokenu)
      const reservationsResponse = await fetch(`${API_BASE_URL}/reservations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const reservationsData = await reservationsResponse.json();

      if (!reservationsResponse.ok) {
        Alert.alert(
          "Błąd",
          reservationsData?.error ?? "Nie udało się pobrać rezerwacji.",
        );
        return;
      }

      setReservations(reservationsData);

      // pobierz miejsca
      const spotsResponse = await fetch(`${API_BASE_URL}/spots`);
      const spotsData: ParkingSpot[] = await spotsResponse.json();

      const map: Record<number, string> = {};
      for (const spot of spotsData) {
        map[spot.id] = spot.name;
      }
      setSpotNameById(map);
    } catch {
      Alert.alert("Błąd", "Nie mogę połączyć się z serwerem.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [loadAll]),
  );

  async function logout() {
    await hardLogout();
    router.replace("/login");
  }

  async function payReservation(reservationId: number) {
    try {
      const token = await getToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/reservations/${reservationId}/pay`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Błąd", data?.error ?? "Nie udało się opłacić.");
        return;
      }

      Alert.alert("Sukces", "Płatność zaksięgowana.");
      await loadAll();
    } catch {
      Alert.alert("Błąd", "Nie mogę połączyć się z serwerem.");
    }
  }

  async function cancelReservation(reservationId: number) {
    try {
      const token = await getToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/reservations/${reservationId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Błąd", data?.error ?? "Nie udało się anulować.");
        return;
      }

      Alert.alert("OK", "Rezerwacja anulowana.");
      await loadAll();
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
        <Text
          style={{ fontSize: 32, fontWeight: "900", color: theme.colors.text }}
        >
          Rezerwacje
        </Text>

        <TouchableOpacity
          onPress={logout}
          style={{
            flexDirection: "row",
            backgroundColor: "#F58E8E",
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 18,
            borderWidth: 2,
            borderColor: "#111827",
          }}
        >
          <Text style={{ color: theme.colors.text, fontWeight: "900" }}>
            Wyloguj
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        style={{ marginTop: 14 }}
        data={reservations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 20, gap: 12 }}
        ListEmptyComponent={
          <Text style={{ marginTop: 10, color: "#6B7280", fontWeight: "700" }}>
            Brak rezerwacji.
          </Text>
        }
        renderItem={({ item }) => {
          const isPaid = String(item.payment_status).toLowerCase() === "paid";
          const spotName =
            spotNameById[item.spot_id] ?? `Miejsce ${item.spot_id}`;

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
                  fontSize: 22,
                  fontWeight: "900",
                  color: theme.colors.text,
                }}
              >
                {spotName}
              </Text>

              <Text style={{ fontWeight: "800", color: theme.colors.text }}>
                Od: {item.start_time}
              </Text>

              <Text style={{ fontWeight: "800", color: theme.colors.text }}>
                Do: {item.end_time}
              </Text>

              <Text
                style={{
                  fontWeight: "900",
                  color: isPaid ? theme.colors.greenText : theme.colors.redText,
                }}
              >
                Płatność: {isPaid ? "OPŁACONA" : "NIEOPŁACONA"}
              </Text>

              <TouchableOpacity
                disabled={isPaid}
                onPress={() => payReservation(item.id)}
                style={{
                  backgroundColor: isPaid
                    ? theme.colors.disabled
                    : theme.colors.blue,
                  borderWidth: 2,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.button,
                  paddingVertical: 14,
                  alignItems: "center",
                  opacity: isPaid ? 0.8 : 1,
                }}
              >
                <Text
                  style={{ color: "white", fontWeight: "900", fontSize: 18 }}
                >
                  {isPaid ? "Opłacone" : "Opłać (symulacja)"}
                </Text>
              </TouchableOpacity>

              {/* anuluj */}
              <TouchableOpacity
                onPress={() => cancelReservation(item.id)}
                style={{
                  backgroundColor: theme.colors.red,
                  borderWidth: 2,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.button,
                  paddingVertical: 14,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ color: "white", fontWeight: "900", fontSize: 18 }}
                >
                  Anuluj rezerwację
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}
