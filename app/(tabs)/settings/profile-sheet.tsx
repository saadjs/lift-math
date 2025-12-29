import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  MAX_GYM_PROFILES,
  MAX_PROFILE_NAME_LENGTH,
  useSettings,
} from "../../../context/SettingsContext";
import { useThemeColor } from "../../../utils/theme";

const DISMISS_DELAY_MS = 220;

export default function ProfileSheetScreen() {
  const colors = useThemeColor();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const settings = useSettings();
  const canCreateProfile = settings.profiles.length < MAX_GYM_PROFILES;
  const canDeleteProfile = settings.profiles.length > 1;

  const dismissThen = useCallback(
    (action?: () => void) => {
      router.back();
      if (action) {
        setTimeout(action, DISMISS_DELAY_MS);
      }
    },
    [router],
  );

  const normalizeProfileName = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return "";
    return trimmed.slice(0, MAX_PROFILE_NAME_LENGTH);
  };

  const handleRename = (profileId: string, currentName: string) => {
    dismissThen(() => {
      Alert.prompt(
        "Rename Profile",
        `Enter a new name (max ${MAX_PROFILE_NAME_LENGTH} characters).`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Save",
            onPress: (name?: string) => {
              if (!name) return;
              const normalized = normalizeProfileName(name);
              if (!normalized) return;
              settings.renameProfile(profileId, normalized);
            },
          },
        ],
        "plain-text",
        normalizeProfileName(currentName),
      );
    });
  };

  const handleCreateProfile = () => {
    if (!canCreateProfile) return;
    dismissThen(() => {
      Alert.prompt(
        "New Gym Profile",
        `Name this profile (max ${MAX_PROFILE_NAME_LENGTH} characters).`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Create",
            onPress: (name?: string) => {
              if (!name) return;
              const normalized = normalizeProfileName(name);
              if (!normalized) return;
              settings.createProfile(normalized);
            },
          },
        ],
        "plain-text",
      );
    });
  };

  const handleDeleteProfile = (profileId: string, profileName: string) => {
    if (!canDeleteProfile) return;
    dismissThen(() => {
      Alert.alert(
        "Delete Profile",
        `Delete "${profileName}"? This cannot be undone.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => settings.deleteProfile(profileId),
          },
        ],
      );
    });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.sheet }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Profiles</Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.dismissButton,
            pressed && styles.rowPressed,
          ]}
        >
          <SymbolView name="xmark" size={16} tintColor={colors.textSecondary} />
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          {settings.profiles.map((profile) => {
            const isActive = profile.id === settings.activeProfileId;
            return (
              <View key={profile.id} style={styles.row}>
                <Pressable
                  onPress={() =>
                    dismissThen(() => settings.setActiveProfileId(profile.id))
                  }
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.rowMain,
                    pressed && styles.rowPressed,
                  ]}
                >
                  <View style={styles.rowLeft}>
                    <SymbolView
                      name={isActive ? "checkmark.circle.fill" : "circle"}
                      size={18}
                      tintColor={
                        isActive ? colors.accent : colors.textSecondary
                      }
                    />
                    <Text style={[styles.rowText, { color: colors.text }]}>
                      {profile.name}
                    </Text>
                  </View>
                  {isActive ? (
                    <View
                      style={[
                        styles.activePill,
                        { backgroundColor: colors.accent },
                      ]}
                    >
                      <Text style={styles.activePillText}>ACTIVE</Text>
                    </View>
                  ) : null}
                </Pressable>
                <View style={styles.rowActions}>
                  <Pressable
                    onPress={() => handleRename(profile.id, profile.name)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.iconButton,
                      pressed && styles.rowPressed,
                    ]}
                  >
                    <SymbolView
                      name="pencil"
                      size={16}
                      tintColor={colors.textSecondary}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      handleDeleteProfile(profile.id, profile.name)
                    }
                    accessibilityRole="button"
                    disabled={!canDeleteProfile}
                    style={({ pressed }) => [
                      styles.iconButton,
                      pressed && styles.rowPressed,
                      !canDeleteProfile && styles.rowDisabled,
                    ]}
                  >
                    <SymbolView
                      name="trash"
                      size={16}
                      tintColor={colors.danger}
                    />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.section}>
          <Pressable
            onPress={handleCreateProfile}
            accessibilityRole="button"
            disabled={!canCreateProfile}
            style={({ pressed }) => [
              styles.row,
              pressed && styles.rowPressed,
              !canCreateProfile && styles.rowDisabled,
            ]}
          >
            <View style={styles.rowLeft}>
              <SymbolView
                name="plus"
                size={18}
                tintColor={colors.textSecondary}
              />
              <Text style={[styles.rowText, { color: colors.textSecondary }]}>
                {canCreateProfile
                  ? "Create New Profile"
                  : "Create New Profile (Max 5)"}
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  dismissButton: {
    padding: 6,
    borderRadius: 999,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 16,
  },
  section: {
    gap: 6,
  },
  divider: {
    height: 1,
  },
  row: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowPressed: {
    opacity: 0.7,
  },
  rowDisabled: {
    opacity: 0.5,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  rowActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: 12,
  },
  iconButton: {
    padding: 6,
    borderRadius: 999,
  },
  rowText: {
    fontSize: 15,
    fontWeight: "600",
  },
  activePill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  activePillText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: "#ffffff",
  },
});
