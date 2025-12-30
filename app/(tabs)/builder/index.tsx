import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PlatesGrid from "../../../components/barbells/PlatesGrid";
import MissingPlatesNotice from "../../../components/calculator/MissingPlatesNotice";
import { useSettings } from "../../../context/SettingsContext";
import { formatNumber } from "../../../utils/format";
import { TOP_TABS_OVERLAY_OFFSET } from "../../../utils/layout";
import { plateWeights } from "../../../utils/plates";
import { useThemeColor } from "../../../utils/theme";

const emptyCounts = {
  lbs: Object.fromEntries(
    plateWeights.lbs.map((weight) => [String(weight), 0]),
  ),
  kgs: Object.fromEntries(
    plateWeights.kgs.map((weight) => [String(weight), 0]),
  ),
} as const;

export default function EquipmentBuilder() {
  const colors = useThemeColor();
  const router = useRouter();
  const settings = useSettings();
  const unit = settings.unit;
  const unitLabel = unit === "lbs" ? "LBS" : "KGS";

  const [perSideCounts, setPerSideCounts] = useState({
    lbs: { ...emptyCounts.lbs },
    kgs: { ...emptyCounts.kgs },
  });

  const updatePlate = (id: string, delta: number) => {
    setPerSideCounts((current) => {
      const nextValue = Math.max(0, (current[unit][id] ?? 0) + delta);
      return {
        ...current,
        [unit]: {
          ...current[unit],
          [id]: nextValue,
        },
      };
    });
  };

  const { totalPerSide, totalPlates, totalWeight, missingInventory } =
    useMemo(() => {
      const counts = perSideCounts[unit];
      const totalPerSideValue = Object.entries(counts).reduce(
        (sum, [plate, count]) => sum + Number(plate) * count,
        0,
      );
      const totalPlatesValue = Object.values(counts).reduce(
        (sum, count) => sum + count,
        0,
      );
      const totalWeightValue = settings.barbellWeight + totalPerSideValue * 2;
      const availableCounts = settings.plateCounts[unit];
      const hasMissing = Object.entries(counts).some(([plate, count]) => {
        const needed = count * 2;
        const available = availableCounts[plate] ?? 0;
        return needed > available;
      });

      return {
        totalPerSide: totalPerSideValue,
        totalPlates: totalPlatesValue,
        totalWeight: totalWeightValue,
        missingInventory: hasMissing,
      };
    }, [perSideCounts, settings.barbellWeight, settings.plateCounts, unit]);

  const showMissingPlatesMessage =
    !settings.hideMissingPlatesMessage && totalPlates > 0 && missingInventory;

  const handleSendToCalculator = () => {
    router.push({
      pathname: "/calculator",
      params: { target: formatNumber(totalWeight) },
    });
  };

  const handleReset = () => {
    setPerSideCounts({
      lbs: { ...emptyCounts.lbs },
      kgs: { ...emptyCounts.kgs },
    });
  };
  const topPadding = styles.container.paddingTop + TOP_TABS_OVERLAY_OFFSET;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View
        style={[styles.background, { backgroundColor: colors.background }]}
      />
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: topPadding }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.summaryTitle, { color: colors.textSecondary }]}>
            Load Builder
          </Text>
          <View style={styles.summaryRow}>
            <Text
              style={[styles.summaryLabel, { color: colors.textSecondary }]}
            >
              Barbell
            </Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {formatNumber(settings.barbellWeight)} {unitLabel.toLowerCase()}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text
              style={[styles.summaryLabel, { color: colors.textSecondary }]}
            >
              Plates per side
            </Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {formatNumber(totalPerSide)} {unitLabel.toLowerCase()}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text
              style={[styles.summaryLabel, { color: colors.textSecondary }]}
            >
              Total weight
            </Text>
            <Text style={[styles.summaryTotal, { color: colors.text }]}>
              {formatNumber(totalWeight)} {unitLabel.toLowerCase()}
            </Text>
          </View>
          <MissingPlatesNotice visible={showMissingPlatesMessage} />
        </View>

        <PlatesGrid
          unit={unit}
          plateCounts={perSideCounts[unit]}
          onPlateChange={updatePlate}
          title="Plates Per Side"
          pillText="Build your load"
        />

        <View style={styles.actions}>
          <Pressable
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            onPress={handleSendToCalculator}
          >
            <SymbolView
              name="arrow.right.circle.fill"
              size={18}
              tintColor={colors.primaryText}
            />
            <Text style={[styles.primaryText, { color: colors.primaryText }]}>
              Send to Calculator
            </Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={handleReset}>
            <Text
              style={[styles.secondaryText, { color: colors.textSecondary }]}
            >
              Clear Builder
            </Text>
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
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 24,
    gap: 16,
  },
  summaryCard: {
    borderRadius: 24,
    padding: 16,
    gap: 10,
  },
  summaryTitle: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  summaryTotal: {
    fontSize: 18,
    fontWeight: "700",
  },
  actions: {
    marginTop: 8,
  },
  primaryButton: {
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
    marginTop: 8,
    alignItems: "center",
    paddingVertical: 8,
    marginBottom: 24,
  },
  secondaryText: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
