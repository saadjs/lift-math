import { Stack } from "expo-router";

export default function CalculatorLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="plate-details"
        options={{ title: "Plate Details", headerBackTitle: "Back" }}
      />
    </Stack>
  );
}
