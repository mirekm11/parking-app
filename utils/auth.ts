import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "parking_token";
const ROLE_KEY = "parking_role";

export async function saveAuth(token: string, role: string) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(ROLE_KEY, role);
}

export function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export function getRole() {
  return AsyncStorage.getItem(ROLE_KEY);
}

export async function clearAuth() {
  await AsyncStorage.multiRemove([TOKEN_KEY, ROLE_KEY]);
}

export async function hardLogout() {
  await clearAuth();
  const still = await getToken();
  if (still) await clearAuth();
}
