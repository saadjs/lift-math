import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColor } from "../../utils/theme";

interface EquipmentActionsProps {
  onSave: () => void;
  onReset: () => void;
}

export default function EquipmentActions({
  onSave,
  onReset,
}: EquipmentActionsProps) {
  const colors = useThemeColor();

  return (
    <View>
      <Pressable
        style={[styles.primaryButton, { backgroundColor: colors.primary }]}
        onPress={onSave}
      >
        <SymbolView
          name="checkmark.circle.fill"
          size={20}
          tintColor={colors.primaryText}
        />
        <Text style={[styles.primaryText, { color: colors.primaryText }]}>
          Save Equipment
        </Text>
      </Pressable>
      <Pressable style={styles.secondaryButton} onPress={onReset}>
        <Text style={[styles.secondaryText, { color: colors.textSecondary }]}>
          Reset Plate Selection
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    marginTop: 18,
    marginBottom: 18,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  primaryText: {
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    marginTop: 2,
    marginBottom: 2,
    alignItems: "center",
    paddingVertical: 8,
  },
  secondaryText: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
