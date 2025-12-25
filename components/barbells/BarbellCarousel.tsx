import { ScrollView, StyleSheet, Text, View } from "react-native";
import BarbellCard from "./BarbellCard";
import { useThemeColor } from "../../utils/theme";

interface Barbell {
  id: string;
  name: string;
  weight: { lbs: number; kgs: number };
}

interface BarbellCarouselProps {
  barbells: Barbell[];
  selectedBarId: string;
  unit: "lbs" | "kgs";
  onSelectBarbell: (id: string) => void;
}

export default function BarbellCarousel({
  barbells,
  selectedBarId,
  unit,
  onSelectBarbell,
}: BarbellCarouselProps) {
  const colors = useThemeColor();

  return (
    <View>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Select Barbell
      </Text>
      <Text style={[styles.sectionHint, { color: colors.textSecondary }]}>
        Tap a bar to switch anytime.
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.barbellRow}
      >
        {barbells.map((barbell) => (
          <BarbellCard
            key={barbell.id}
            barbell={barbell}
            isSelected={selectedBarId === barbell.id}
            unit={unit}
            onPress={() => onSelectBarbell(barbell.id)}
          />
        ))}
      </ScrollView>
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
  barbellRow: {
    marginTop: 16,
    paddingBottom: 12,
    gap: 14,
  },
});
