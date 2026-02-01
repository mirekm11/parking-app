import * as Location from "expo-location";

type Coords = {
  latitude: number;
  longitude: number;
};

export async function getUserLocationOnce(): Promise<Coords> {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (permission.status !== "granted") {
    throw new Error("LOCATION_PERMISSION_DENIED");
  }

  // pobranie lokalizacji
  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch {
    const last = await Location.getLastKnownPositionAsync();
    if (!last) throw new Error("LOCATION_UNAVAILABLE");

    return {
      latitude: last.coords.latitude,
      longitude: last.coords.longitude,
    };
  }
}
