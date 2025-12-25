import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColor } from "../../utils/theme";

interface UnitAndBarControlsProps {
  unit: "LBS" | "KG";
  onUnitChange: (unit: "LBS" | "KG") => void;
  barWeight: number;
}

export default function UnitAndBarControls({
  unit,
  onUnitChange,
  barWeight,
}: UnitAndBarControlsProps) {
  const colors = useThemeColor();

  return (
    <View style={styles.controlsRow}>
      <View
        style={[styles.unitToggle, { backgroundColor: colors.inputBackground }]}
      >
        <Pressable
          style={[
            styles.unitPill,
            unit === "LBS" && { backgroundColor: colors.accent },
          ]}
          onPress={() => onUnitChange("LBS")}
        >
          <Text
            style={[
              styles.unitText,
              {
                color:
                  unit === "LBS" ? colors.primaryText : colors.textSecondary,
              },
            ]}
          >
            LBS
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.unitPill,
            unit === "KG" && { backgroundColor: colors.accent },
          ]}
          onPress={() => onUnitChange("KG")}
        >
          <Text
            style={[
              styles.unitText,
              {
                color:
                  unit === "KG" ? colors.primaryText : colors.textSecondary,
              },
            ]}
          >
            KG
          </Text>
        </Pressable>
      </View>
      <Pressable
        style={[styles.barPill, { backgroundColor: colors.inputBackground }]}
      >
        <SymbolView
          name="arrow.left.and.right"
          size={14}
          tintColor={colors.textSecondary}
        />
        <Text style={[styles.barPillText, { color: colors.textSecondary }]}>
          Bar: {barWeight}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  controlsRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  unitToggle: {
    flexDirection: "row",
    borderRadius: 999,
    padding: 3,
  },
  unitPill: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  unitText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  barPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  barPillText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
