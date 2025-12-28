import { StyleSheet, Text, View } from "react-native";
import { plateWeights } from "../../utils/plates";
import { useThemeColor } from "../../utils/theme";
import PlateCard from "./PlateCard";

interface PlatesGridProps {
  unit: "lbs" | "kgs";
  plateCounts: Record<string, number>;
  onPlateChange: (id: string, delta: number) => void;
  title?: string;
  pillText?: string;
}

export default function PlatesGrid({
  unit,
  plateCounts,
  onPlateChange,
  title = "Available Plates",
  pillText = "Plates owned",
}: PlatesGridProps) {
  const colors = useThemeColor();
  const plateWeightsForUnit = plateWeights[unit];

  return (
    <View>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {title}
        </Text>
        <View style={[styles.pill, { backgroundColor: colors.card }]}>
          <Text style={[styles.pillText, { color: colors.textSecondary }]}>
            {pillText}
          </Text>
        </View>
      </View>

      <View style={styles.platesGrid}>
        {plateWeightsForUnit.map((weight) => {
          const id = String(weight);
          return (
            <PlateCard
              key={id}
              plateId={id}
              plateLabel={id}
              unit={unit}
              count={plateCounts[id] ?? 0}
              onDecrement={() => onPlateChange(id, -1)}
              onIncrement={() => onPlateChange(id, 1)}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  sectionRow: {
    marginTop: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pill: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  platesGrid: {
    marginTop: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
});
