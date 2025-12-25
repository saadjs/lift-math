import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BarbellCarousel from "../components/barbells/BarbellCarousel";
import BarbellsHeader from "../components/barbells/BarbellsHeader";
import EquipmentActions from "../components/barbells/EquipmentActions";
import PlatesGrid from "../components/barbells/PlatesGrid";
import WarningToggle from "../components/barbells/WarningToggle";
import { useSettings } from "../context/SettingsContext";
import { plateWeights } from "../utils/plates";
import { useThemeColor } from "../utils/theme";

const barbells = [
  {
    id: "standard-45",
    name: "Standard Barbell",
    weight: { lbs: 45, kgs: 20 },
  },
  {
    id: "35",
    name: "Standard Bar",
    weight: { lbs: 35, kgs: 15 },
  },
  {
    id: "training-25",
    name: "Training Bar",
    weight: { lbs: 25, kgs: 10 },
  },
];

export default function Barbells() {
  const colors = useThemeColor();
  const router = useRouter();
  const settings = useSettings();

  // Local state for the form, initialized from settings
  const [unit, setUnit] = useState<"lbs" | "kgs">(settings.unit);
  const [selectedBar, setSelectedBar] = useState(settings.selectedBarId);
  const [plateCounts, setPlateCounts] = useState(settings.plateCounts);
  const [hideMissingPlatesMessage, setHideMissingPlatesMessage] = useState(
    settings.hideMissingPlatesMessage,
  );

  // Sync local state when settings change (e.g. initial load)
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

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View
        style={[styles.background, { backgroundColor: colors.background }]}
      />
      <View style={styles.container}>
        <BarbellsHeader
          unit={unit}
          onUnitChange={setUnit}
          onBack={() => router.back()}
        />

        <ScrollView showsVerticalScrollIndicator={false}>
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
        </ScrollView>

        <EquipmentActions
          onSave={async () => {
            const bar = barbells.find((b) => b.id === selectedBar);
            const weight = bar?.weight[unit] ?? 45;

            await Promise.all([
              settings.setUnit(unit),
              settings.setBarbellWeight(weight),
              settings.setSelectedBarId(selectedBar),
              settings.setPlateCounts(plateCounts),
              settings.setHideMissingPlatesMessage(hideMissingPlatesMessage),
              settings.setOnboardingComplete(true),
            ]);

            router.push("/calculator");
          }}
          onReset={() => {
            setSelectedBar("standard-45");
            settings.setHideMissingPlatesMessage(false);
            setHideMissingPlatesMessage(false);
            setPlateCounts({
              lbs: Object.fromEntries(
                plateWeights.lbs.map((weight) => [String(weight), 0]),
              ) as Record<string, number>,
              kgs: Object.fromEntries(
                plateWeights.kgs.map((weight) => [String(weight), 0]),
              ) as Record<string, number>,
            });
          }}
        />
      </View>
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
    flex: 1,
    paddingHorizontal: 20,
  },
});
