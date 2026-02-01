import { FontAwesome5 } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { theme } from "../../constants/theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.blue,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Miejsca",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="car" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="reservations"
        options={{
          title: "Rezerwacje",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="receipt" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
