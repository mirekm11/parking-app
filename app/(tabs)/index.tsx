import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { API_BASE_URL } from "../../constants/api";
import { getToken, hardLogout } from "../../utils/auth";
import { calculateDistanceKm } from "../../utils/distance";
import { getUserLocationOnce } from "../../utils/location";

type ParkingSpot = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  is_active: boolean | number;
};

type UserCoords = {
  latitude: number;
  longitude: number;
};

type SpotWithDistance = ParkingSpot & {
  distanceKm: number | null;
};

export default function SpotsScreen() {
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [searchText, setSearchText] = useState("");
  const [startTime, setStartTime] = useState("2026-01-31 13:00");
  const [endTime, setEndTime] = useState("2026-01-31 14:00");
  const [userCoords, setUserCoords] = useState<UserCoords | null>(null);

  const gpsAskedRef = useRef(false);

  async function logout() {
    await hardLogout();
    router.replace("/login");
  }

  async function loadSpots() {
    try {
      const response = await fetch(`${API_BASE_URL}/spots`);
      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Błąd", data?.error ?? "Nie udało się pobrać miejsc.");
        return;
      }

      setSpots(Array.isArray(data) ? data : []);
    } catch {
      Alert.alert("Błąd", "Nie udało się połączyć z serwerem.");
    }
  }

  async function askGpsAndGetLocation() {
    if (gpsAskedRef.current) return;
    gpsAskedRef.current = true;

    try {
      const coords = await getUserLocationOnce();
      setUserCoords(coords);
    } catch {
      Alert.alert(
        "Lokalizacja",
        "Nie mam dostępu do lokalizacji. Odległość nie będzie pokazana.",
      );

      setUserCoords(null);
    }
  }

  async function reserveSpot(spotId: number) {
    try {
      const token = await getToken();

      if (!token) {
        Alert.alert("Brak sesji", "Zaloguj się ponownie.");
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/reservations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spot_id: spotId,
          start_time: startTime,
          end_time: endTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Błąd", data?.error ?? "Nie udało się zarezerwować.");
        return;
      }

      await loadSpots();
      Alert.alert("OK", "Rezerwacja utworzona.");
    } catch {
      Alert.alert("Błąd", "Nie udało się połączyć z serwerem.");
    }
  }

  useFocusEffect(() => {
    loadSpots();
    askGpsAndGetLocation();
  });

  const spotsWithDistance: SpotWithDistance[] = useMemo(() => {
    return spots.map((spot) => {
      const isActive = spot.is_active === true || spot.is_active === 1;

      if (!userCoords || !isActive) {
        return { ...spot, distanceKm: null };
      }

      const km = calculateDistanceKm(
        userCoords.latitude,
        userCoords.longitude,
        spot.latitude,
        spot.longitude,
      );

      return { ...spot, distanceKm: km };
    });
  }, [spots, userCoords]);

  const filteredAndSorted = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    const filtered = spotsWithDistance.filter((spot) => {
      if (!query) return true;
      return spot.name.toLowerCase().includes(query);
    });

    // sortowanie
    return [...filtered].sort((a, b) => {
      const aActive = a.is_active === true || a.is_active === 1;
      const bActive = b.is_active === true || b.is_active === 1;

      if (aActive !== bActive) return aActive ? -1 : 1;

      const aKm = a.distanceKm;
      const bKm = b.distanceKm;

      if (aKm == null && bKm == null) return 0;
      if (aKm == null) return 1;
      if (bKm == null) return -1;

      return aKm - bKm;
    });
  }, [spotsWithDistance, searchText]);

  function formatApproxKm(km: number | null) {
    if (km == null) return null;
    if (km < 1) return "~1 km";
    return `~${Math.round(km)} km`;
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#ffffff",
        paddingTop: (StatusBar.currentHeight ?? 0) + 2,
        paddingHorizontal: 14,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 5,
        }}
      >
        <Text style={{ fontSize: 32, fontWeight: "900", color: "#111827" }}>
          Miejsca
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
          <Text style={{ fontWeight: "800", color: "#111827", fontSize: 16 }}>
            Wyloguj
          </Text>
        </TouchableOpacity>
      </View>

      {/* wyszukiwarka */}
      <View
        style={{
          backgroundColor: "#F6F0E6",
          borderRadius: 14,
          borderWidth: 2,
          borderColor: "#111827",
          padding: 8,
          marginBottom: 5,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: "900", marginBottom: 10 }}>
          Wyszukaj
        </Text>

        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="np. Centrum"
          placeholderTextColor="#6B7280"
          style={{
            backgroundColor: "#F8FAFC",
            borderRadius: 14,
            borderWidth: 2,
            borderColor: "#111827",
            paddingHorizontal: 10,
            paddingVertical: 8,
            fontSize: 14,
          }}
        />
      </View>

      {/* czas */}
      <View
        style={{
          backgroundColor: "#F6F1E7",
          borderRadius: 18,
          borderWidth: 2,
          borderColor: "#CBD5E1",
          padding: 12,
          marginBottom: 10,
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "900", marginBottom: 10 }}>
          Czas rezerwacji
        </Text>

        <TextInput
          value={startTime}
          onChangeText={setStartTime}
          style={{
            backgroundColor: "#eceff3",
            borderRadius: 14,
            borderWidth: 2,
            borderColor: "#000000",
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 14,
            marginBottom: 10,
          }}
        />

        <TextInput
          value={endTime}
          onChangeText={setEndTime}
          style={{
            backgroundColor: "#eceff3",
            borderRadius: 14,
            borderWidth: 2,
            borderColor: "#000000",
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 14,
          }}
        />
      </View>

      {/* lista */}
      <FlatList
        data={filteredAndSorted}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 18 }}
        renderItem={({ item }) => {
          const isActive = item.is_active === true || item.is_active === 1;
          const distanceText = isActive
            ? formatApproxKm(item.distanceKm)
            : null;

          return (
            <View
              style={{
                backgroundColor: "#F6F0E6",
                borderRadius: 18,
                borderWidth: 2,
                borderColor: "#111827",
                padding: 14,
                marginBottom: 12,
              }}
            >
              <Text
                style={{ fontSize: 18, fontWeight: "900", color: "#111827" }}
              >
                {item.name}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 5,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "900",
                    color: isActive ? "#15803D" : "#DC2626",
                  }}
                >
                  {isActive ? "Dostępne" : "Zablokowane"}
                </Text>

                {distanceText ? (
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "900",
                      color: "#111827",
                    }}
                  >
                    {distanceText}
                  </Text>
                ) : null}
              </View>

              <TouchableOpacity
                disabled={!isActive}
                onPress={() => reserveSpot(item.id)}
                style={{
                  marginTop: 5,
                  backgroundColor: isActive ? "#5279ce" : "#CBD5E1",
                  paddingVertical: 10,
                  borderRadius: 18,
                  borderWidth: 2,
                  borderColor: "#111827",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: isActive ? "#ffffff" : "#64748B",
                    fontSize: 18,
                    fontWeight: "900",
                  }}
                >
                  {isActive ? "Zarezerwuj" : "Niedostępne"}
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}
