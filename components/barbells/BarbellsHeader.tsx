import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColor } from "../../utils/theme";

interface BarbellsHeaderProps {
  unit: "lbs" | "kgs";
  onUnitChange: (unit: "lbs" | "kgs") => void;
  onBack: () => void;
}

export default function BarbellsHeader({
  unit,
  onUnitChange,
  onBack,
}: BarbellsHeaderProps) {
  const colors = useThemeColor();

  return (
    <View style={styles.headerRow}>
      <Pressable
        style={[styles.backButton, { backgroundColor: colors.card }]}
        onPress={onBack}
      >
        <SymbolView name="chevron.left" size={18} tintColor={colors.text} />
      </Pressable>
      <Text
        style={[styles.headerTitle, { color: colors.text }]}
        pointerEvents="none"
      >
        LiftMath Profile
      </Text>
      <View style={[styles.unitToggle, { backgroundColor: colors.card }]}>
        <Pressable
          style={[
            styles.unitPill,
            unit === "lbs" && { backgroundColor: colors.accent },
          ]}
          onPress={() => onUnitChange("lbs")}
        >
          <Text
            style={[
              styles.unitText,
              {
                color:
                  unit === "lbs" ? colors.primaryText : colors.textSecondary,
              },
            ]}
          >
            LBS
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.unitPill,
            unit === "kgs" && { backgroundColor: colors.accent },
          ]}
          onPress={() => onUnitChange("kgs")}
        >
          <Text
            style={[
              styles.unitText,
              {
                color:
                  unit === "kgs" ? colors.primaryText : colors.textSecondary,
              },
            ]}
          >
            KGS
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
  },
  unitToggle: {
    flexDirection: "row",
    borderRadius: 999,
    padding: 3,
    gap: 4,
  },
  unitPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  unitText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
});
