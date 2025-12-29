import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSettings } from "../context/SettingsContext";
import { useThemeColor } from "../utils/theme";

export default function ProfileContextMenu() {
  const colors = useThemeColor();
  const router = useRouter();
  const settings = useSettings();
  const activeProfile =
    settings.profiles.find(
      (profile) => profile.id === settings.activeProfileId,
    ) ?? settings.profiles[0];
  const activeProfileName = activeProfile?.name?.trim() || "Profile";

  return (
    <>
      <Pressable
        onPress={() => router.push("/settings/profile-sheet")}
        accessibilityRole="button"
        accessibilityLabel={`Active profile: ${activeProfileName}`}
        style={({ pressed }) => [
          styles.trigger,
          pressed && styles.triggerPressed,
        ]}
      >
        <View style={styles.triggerRow}>
          <Text style={[styles.triggerText, { color: colors.text }]}>
            {activeProfileName}
          </Text>
          <SymbolView name="chevron.down" size={12} tintColor={colors.text} />
        </View>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    alignSelf: "flex-start",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  triggerPressed: {
    opacity: 0.7,
  },
  triggerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  triggerText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
