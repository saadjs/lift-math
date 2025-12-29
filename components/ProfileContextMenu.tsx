import {
  Button,
  ContextMenu,
  Host,
  HStack,
  Image,
  Text,
} from "@expo/ui/swift-ui";
import { frame, padding } from "@expo/ui/swift-ui/modifiers";
import { Alert, StyleSheet } from "react-native";
import {
  MAX_GYM_PROFILES,
  MAX_PROFILE_NAME_LENGTH,
  useSettings,
} from "../context/SettingsContext";
import { useThemeColor } from "../utils/theme";

export default function ProfileContextMenu() {
  const colors = useThemeColor();
  const settings = useSettings();
  const activeProfile =
    settings.profiles.find(
      (profile) => profile.id === settings.activeProfileId,
    ) ?? settings.profiles[0];
  const canCreateProfile = settings.profiles.length < MAX_GYM_PROFILES;
  const canDeleteProfile = settings.profiles.length > 1;

  const normalizeProfileName = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return "";
    return trimmed.slice(0, MAX_PROFILE_NAME_LENGTH);
  };

  const handleRename = (profileId: string, currentName: string) => {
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
  };

  const handleCreateProfile = () => {
    if (!canCreateProfile) return;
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
  };

  const handleDeleteProfile = (profileId: string, profileName: string) => {
    if (!canDeleteProfile) return;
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
  };

  return (
    <Host matchContents style={styles.host}>
      <ContextMenu activationMethod="singlePress">
        <ContextMenu.Trigger>
          <Button
            variant="plain"
            controlSize="small"
            color={colors.text}
            modifiers={[
              padding({ horizontal: 6, vertical: 4 }),
              frame({ minWidth: 80 }),
            ]}
          >
            <HStack spacing={6} alignment="center">
              <Text color={colors.text} weight="semibold">
                {activeProfile?.name ?? "Profile"}
              </Text>
              <Image systemName="chevron.down" size={12} color={colors.text} />
            </HStack>
          </Button>
        </ContextMenu.Trigger>
        <ContextMenu.Items>
          {settings.profiles.map((profile) => {
            const isActive = profile.id === settings.activeProfileId;
            return (
              <ContextMenu key={profile.id}>
                <ContextMenu.Trigger>
                  <Button
                    systemImage={isActive ? "checkmark.circle.fill" : "circle"}
                  >
                    {profile.name}
                  </Button>
                </ContextMenu.Trigger>
                <ContextMenu.Items>
                  {!isActive && (
                    <Button
                      systemImage="checkmark"
                      onPress={() => settings.setActiveProfileId(profile.id)}
                    >
                      Set Active
                    </Button>
                  )}
                  <Button
                    systemImage="pencil"
                    onPress={() => handleRename(profile.id, profile.name)}
                  >
                    Rename
                  </Button>
                  <Button
                    systemImage="trash"
                    role="destructive"
                    onPress={() =>
                      handleDeleteProfile(profile.id, profile.name)
                    }
                    disabled={!canDeleteProfile}
                  >
                    Delete
                  </Button>
                </ContextMenu.Items>
              </ContextMenu>
            );
          })}
          <Button
            systemImage="plus"
            onPress={handleCreateProfile}
            disabled={!canCreateProfile}
          >
            {canCreateProfile
              ? "Create New Profile"
              : "Create New Profile (Max 5)"}
          </Button>
        </ContextMenu.Items>
      </ContextMenu>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: "flex-start",
  },
});
