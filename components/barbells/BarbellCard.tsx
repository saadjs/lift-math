import { StyleSheet, Text, View } from "react-native";
import { useThemeColor } from "../../utils/theme";

interface Barbell {
  id: string;
  name: string;
  weight: { lbs: number; kgs: number };
}

interface BarbellCardProps {
  barbell: Barbell;
  isSelected: boolean;
  unit: "lbs" | "kgs";
  onPress: () => void;
}

export default function BarbellCard({
  barbell,
  isSelected,
  unit,
  onPress,
}: BarbellCardProps) {
  const colors = useThemeColor();
  const unitLabel = unit === "lbs" ? "LBS" : "KG";

  return (
    <View
      style={[
        styles.barbellCard,
        { backgroundColor: colors.barbellCard },
        isSelected && {
          borderColor: colors.accent,
          borderWidth: 2,
          backgroundColor: colors.barbellCardSelected,
        },
      ]}
      onTouchEnd={onPress}
    >
      {isSelected && (
        <View style={[styles.selectedTag, { backgroundColor: colors.accent }]}>
          <Text style={[styles.selectedTagText, { color: colors.primaryText }]}>
            SELECTED
          </Text>
        </View>
      )}

      <View style={styles.barbellVisual}>
        <View style={styles.barbellShaft}>
          {[-20, -5, 10, 25, 40, 55, 70, 85, 100, 115, 130, 145].map(
            (offset) => (
              <View
                key={offset}
                style={[styles.barbellShaftTexture, { left: offset }]}
              />
            ),
          )}
        </View>
        <View
          style={[
            styles.barbellCollar,
            {
              height:
                barbell.weight.lbs >= 45
                  ? 48
                  : barbell.weight.lbs >= 35
                    ? 40
                    : 32,
            },
          ]}
        >
          <View style={styles.barbellCollarLine} />
          <View style={styles.barbellCollarLine} />
        </View>
        <View style={styles.barbellSleeve} />
      </View>

      <View style={styles.barbellContent}>
        <Text
          style={[styles.barbellName, { color: colors.text }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {barbell.name.replace(" Barbell", "").replace(" Bar", "")}
        </Text>
        <Text style={[styles.barbellWeight, { color: colors.accent }]}>
          {barbell.weight[unit]}{" "}
          <Text style={styles.barbellUnit}>{unitLabel}</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barbellCard: {
    width: 200,
    height: 150,
    borderRadius: 24,
    padding: 16,
    justifyContent: "space-between",
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "hidden",
  },
  barbellVisual: {
    position: "absolute",
    top: "50%",
    left: -20,
    right: -20,
    height: 60,
    marginTop: -30,
    flexDirection: "row",
    alignItems: "center",
    opacity: 1,
  },
  barbellShaft: {
    width: 160,
    height: 14,
    backgroundColor: "#374151",
    overflow: "hidden",
    position: "relative",
  },
  barbellShaftTexture: {
    position: "absolute",
    top: -10,
    width: 6,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.1)",
    transform: [{ rotate: "30deg" }],
  },
  barbellCollar: {
    width: 18,
    height: 48,
    borderRadius: 2,
    backgroundColor: "#e5e7eb",
    borderWidth: 1,
    borderColor: "#d1d5db",
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 2, height: 0 },
    shadowRadius: 4,
    zIndex: 1,
  },
  barbellCollarLine: {
    width: 2,
    height: "70%",
    backgroundColor: "#9ca3af",
    borderRadius: 1,
  },
  barbellSleeve: {
    flex: 1,
    height: 14,
    backgroundColor: "#bcc7d4",
  },
  barbellContent: {
    flex: 1,
    justifyContent: "flex-end",
  },
  barbellName: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 4,
  },
  barbellWeight: {
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -1,
  },
  barbellUnit: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 1,
  },
  selectedTag: {
    position: "absolute",
    right: 12,
    top: 12,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    zIndex: 1,
  },
  selectedTagText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
});
