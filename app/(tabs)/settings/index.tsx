import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BarbellCarousel from "../../../components/barbells/BarbellCarousel";
import PlatesGrid from "../../../components/barbells/PlatesGrid";
import WarningToggle from "../../../components/barbells/WarningToggle";
import ScreenHeader from "../../../components/ScreenHeader";
import { useSettings } from "../../../context/SettingsContext";
import { barbells, getBarbellWeight } from "../../../utils/barbells";
import { formatNumber } from "../../../utils/format";
import { plateWeights } from "../../../utils/plates";
import { useThemeColor } from "../../../utils/theme";

export default function SettingsScreen() {
  const colors = useThemeColor();
  const settings = useSettings();

  const [unit, setUnit] = useState<"lbs" | "kgs">(settings.unit);
  const [selectedBar, setSelectedBar] = useState(settings.selectedBarId);
  const [plateCounts, setPlateCounts] = useState(settings.plateCounts);
  const [hideMissingPlatesMessage, setHideMissingPlatesMessage] = useState(
    settings.hideMissingPlatesMessage,
  );

  useEffect(() => {
    setUnit(settings.unit);
    setSelectedBar(settings.selectedBarId);
    setPlateCounts(settings.plateCounts);
    setHideMissingPlatesMessage(settings.hideMissingPlatesMessage);
  }, [
    settings.unit,
    settings.selectedBarId,
    settings.plateCounts,
    settings.hideMissingPlatesMessage,
  ]);

  const updatePlate = (id: string, delta: number) => {
    setPlateCounts((current) => {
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

  const defaultBarbell = useMemo(
    () => barbells.find((barbell) => barbell.id === selectedBar),
    [selectedBar],
  );

  const unitLabel = unit === "lbs" ? "LBS" : "KGS";
  const barbellLabel = defaultBarbell
    ? `${defaultBarbell.name} - ${formatNumber(
        getBarbellWeight(defaultBarbell.id, unit),
      )} ${unitLabel.toLowerCase()}`
    : "Not Set";

  useEffect(() => {
    const weight = getBarbellWeight(selectedBar, unit);
    settings.setUnit(unit);
    settings.setBarbellWeight(weight);
    settings.setSelectedBarId(selectedBar);
    settings.setPlateCounts(plateCounts);
    settings.setHideMissingPlatesMessage(hideMissingPlatesMessage);
    settings.setOnboardingComplete(true);
  }, [hideMissingPlatesMessage, plateCounts, selectedBar, settings, unit]);

  const handleReset = () => {
    setSelectedBar("standard-45");
    setHideMissingPlatesMessage(false);
    setPlateCounts({
      lbs: Object.fromEntries(
        plateWeights.lbs.map((weight) => [String(weight), 0]),
      ) as Record<string, number>,
      kgs: Object.fromEntries(
        plateWeights.kgs.map((weight) => [String(weight), 0]),
      ) as Record<string, number>,
    });
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View
        style={[styles.background, { backgroundColor: colors.background }]}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="SETTINGS" />
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          Units
        </Text>
        <View style={[styles.unitToggle, { backgroundColor: colors.card }]}>
          <Text style={[styles.unitLabel, { color: colors.textSecondary }]}>
            Default unit
          </Text>
          <View
            style={[styles.pillRow, { backgroundColor: colors.controlButton }]}
          >
            <Pressable
              style={[
                styles.pill,
                unit === "lbs" && { backgroundColor: colors.accent },
              ]}
              onPress={() => setUnit("lbs")}
            >
              <Text
                style={[
                  styles.pillText,
                  {
                    color:
                      unit === "lbs"
                        ? colors.primaryText
                        : colors.textSecondary,
                  },
                ]}
              >
                LBS
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.pill,
                unit === "kgs" && { backgroundColor: colors.accent },
              ]}
              onPress={() => setUnit("kgs")}
            >
              <Text
                style={[
                  styles.pillText,
                  {
                    color:
                      unit === "kgs"
                        ? colors.primaryText
                        : colors.textSecondary,
                  },
                ]}
              >
                KGS
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          Default Barbell
        </Text>
        <BarbellCarousel
          barbells={barbells}
          selectedBarId={selectedBar}
          unit={unit}
          onSelectBarbell={setSelectedBar}
        />

        <PlatesGrid
          unit={unit}
          plateCounts={plateCounts[unit]}
          onPlateChange={updatePlate}
        />

        <WarningToggle
          hideMissingPlatesMessage={hideMissingPlatesMessage}
          onToggle={setHideMissingPlatesMessage}
        />

        <Pressable
          style={[styles.resetButton, { backgroundColor: colors.card }]}
          onPress={handleReset}
        >
          <Text style={[styles.resetText, { color: colors.textSecondary }]}>
            Reset Inventory
          </Text>
        </Pressable>
        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
          Current barbell: {barbellLabel}
        </Text>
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
  scrollContainer: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 6,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  unitToggle: {
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  unitLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  pillRow: {
    flexDirection: "row",
    borderRadius: 999,
    padding: 4,
    gap: 6,
  },
  pill: {
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flex: 1,
    alignItems: "center",
  },
  pillText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  resetButton: {
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
  },
  resetText: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  metaText: {
    fontSize: 12,
    textAlign: "center",
    letterSpacing: 0.2,
    marginBottom: 24,
  },
});
