import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BarbellCarousel from "../../../components/barbells/BarbellCarousel";
import PlatesGrid from "../../../components/barbells/PlatesGrid";
import WarningToggle from "../../../components/barbells/WarningToggle";
import ProfileContextMenu from "../../../components/ProfileContextMenu";
import { useSettings } from "../../../context/SettingsContext";
import { barbells, getBarbellWeight } from "../../../utils/barbells";
import { formatNumber } from "../../../utils/format";
import { TOP_TABS_OVERLAY_OFFSET } from "../../../utils/layout";
import { plateWeights } from "../../../utils/plates";
import { useThemeColor } from "../../../utils/theme";

export default function SettingsScreen() {
  const colors = useThemeColor();
  const settings = useSettings();

  const {
    unit,
    selectedBarId,
    plateCounts,
    hideMissingPlatesMessage,
    setUnit,
    setSelectedBarId,
    setPlateCounts,
    setHideMissingPlatesMessage,
    setOnboardingComplete,
  } = settings;

  const markOnboardingComplete = () => {
    setOnboardingComplete(true);
  };

  const updatePlate = (id: string, delta: number) => {
    const nextValue = Math.max(0, (plateCounts[unit][id] ?? 0) + delta);
    setPlateCounts({
      ...plateCounts,
      [unit]: {
        ...plateCounts[unit],
        [id]: nextValue,
      },
    });
    markOnboardingComplete();
  };

  const defaultBarbell = useMemo(
    () => barbells.find((barbell) => barbell.id === selectedBarId),
    [selectedBarId],
  );

  const unitLabel = unit === "lbs" ? "LBS" : "KGS";
  const barbellLabel = defaultBarbell
    ? `${defaultBarbell.name} - ${formatNumber(
        getBarbellWeight(defaultBarbell.id, unit),
      )} ${unitLabel.toLowerCase()}`
    : "Not Set";

  const handleSelectBarbell = (id: string) => {
    setSelectedBarId(id);
    markOnboardingComplete();
  };

  const handleToggleWarnings = (hidden: boolean) => {
    setHideMissingPlatesMessage(hidden);
    markOnboardingComplete();
  };

  const handleReset = () => {
    setSelectedBarId("standard-45");
    setHideMissingPlatesMessage(false);
    setPlateCounts({
      lbs: Object.fromEntries(
        plateWeights.lbs.map((weight) => [String(weight), 0]),
      ) as Record<string, number>,
      kgs: Object.fromEntries(
        plateWeights.kgs.map((weight) => [String(weight), 0]),
      ) as Record<string, number>,
    });
    markOnboardingComplete();
  };
  const headerTopPadding =
    styles.headerContainer.paddingTop + TOP_TABS_OVERLAY_OFFSET;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View
        style={[styles.background, { backgroundColor: colors.background }]}
      />
      <View style={[styles.headerContainer, { paddingTop: headerTopPadding }]}>
        <ProfileContextMenu />
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerSpacer} />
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
              onPress={() => {
                setUnit("lbs");
                markOnboardingComplete();
              }}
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
              onPress={() => {
                setUnit("kgs");
                markOnboardingComplete();
              }}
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
          selectedBarId={selectedBarId}
          unit={unit}
          onSelectBarbell={handleSelectBarbell}
        />

        <PlatesGrid
          unit={unit}
          plateCounts={plateCounts[unit]}
          onPlateChange={updatePlate}
        />

        <WarningToggle
          hideMissingPlatesMessage={hideMissingPlatesMessage}
          onToggle={handleToggleWarnings}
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
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 6,
  },
  headerSpacer: {
    minHeight: 8,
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
