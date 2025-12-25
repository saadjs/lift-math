import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColor } from "../../utils/theme";

interface WarningToggleProps {
  hideMissingPlatesMessage: boolean;
  onToggle: (hidden: boolean) => void;
}

export default function WarningToggle({
  hideMissingPlatesMessage,
  onToggle,
}: WarningToggleProps) {
  const colors = useThemeColor();

  return (
    <View>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Warnings
        </Text>
        <View
          style={[
            styles.warningIconWrap,
            {
              backgroundColor: hideMissingPlatesMessage
                ? "transparent"
                : colors.card,
            },
          ]}
          accessible={!hideMissingPlatesMessage}
          accessibilityLabel={
            hideMissingPlatesMessage
              ? undefined
              : "Missing plates warning enabled"
          }
          pointerEvents="none"
        >
          {!hideMissingPlatesMessage && (
            <SymbolView
              name="exclamationmark.triangle.fill"
              size={14}
              tintColor={colors.statusWarn}
            />
          )}
        </View>
      </View>
      <Text style={[styles.sectionHint, { color: colors.textSecondary }]}>
        Show a warning when your saved plates cannot match the ideal load.
      </Text>

      <View style={[styles.modeToggle, { backgroundColor: colors.card }]}>
        <Pressable
          style={[
            styles.modePill,
            !hideMissingPlatesMessage && { backgroundColor: colors.accent },
          ]}
          onPress={() => onToggle(false)}
        >
          <Text
            style={[
              styles.modeText,
              {
                color: !hideMissingPlatesMessage
                  ? colors.primaryText
                  : colors.textSecondary,
              },
            ]}
          >
            SHOW
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.modePill,
            hideMissingPlatesMessage && { backgroundColor: colors.accent },
          ]}
          onPress={() => onToggle(true)}
        >
          <Text
            style={[
              styles.modeText,
              {
                color: hideMissingPlatesMessage
                  ? colors.primaryText
                  : colors.textSecondary,
              },
            ]}
          >
            HIDE
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  sectionHint: {
    marginTop: 6,
    fontSize: 13,
  },
  sectionRow: {
    marginTop: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  warningIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  modeToggle: {
    marginTop: 14,
    marginBottom: 8,
    flexDirection: "row",
    borderRadius: 999,
    padding: 3,
    gap: 4,
  },
  modePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  modeText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
});
