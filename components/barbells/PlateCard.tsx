import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getPlateColor, getPlateTextColor } from "../../utils/plates";
import { useThemeColor } from "../../utils/theme";

interface PlateCardProps {
  plateId: string;
  plateLabel: string;
  unit: "lbs" | "kgs";
  count: number;
  onDecrement: () => void;
  onIncrement: () => void;
}

export default function PlateCard({
  plateId,
  plateLabel,
  unit,
  count,
  onDecrement,
  onIncrement,
}: PlateCardProps) {
  const colors = useThemeColor();
  const unitUpper = unit === "lbs" ? "LBS" : "KG";
  const plateNum = Number(plateId);
  const plateColor = getPlateColor(unitUpper, plateNum);
  const textColor = getPlateTextColor(unitUpper, plateNum);

  return (
    <View style={[styles.plateCard, { backgroundColor: colors.plateCard }]}>
      <View
        style={[
          styles.plateCircle,
          {
            backgroundColor: plateColor,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.plateValue, { color: textColor }]}>
          {plateLabel}
        </Text>
        <Text style={[styles.plateUnit, { color: textColor, opacity: 0.8 }]}>
          {unit.toUpperCase()}
        </Text>
      </View>
      <View style={styles.plateControls}>
        <Pressable
          style={[
            styles.controlButton,
            { backgroundColor: colors.controlButton },
          ]}
          onPress={onDecrement}
        >
          <SymbolView name="minus" size={14} tintColor={colors.textSecondary} />
        </Pressable>
        <Text style={[styles.controlValue, { color: colors.text }]}>
          {count}
        </Text>
        <Pressable
          style={[styles.controlButton, { backgroundColor: colors.accent }]}
          onPress={onIncrement}
        >
          <SymbolView name="plus" size={14} tintColor={colors.primaryText} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plateCard: {
    width: "47%",
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: "center",
  },
  plateCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  plateValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  plateUnit: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  plateControls: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  controlButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  controlValue: {
    minWidth: 22,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
  },
});
