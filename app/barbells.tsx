import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSettings } from "../context/SettingsContext";
import {
  getPlateColor,
  getPlateTextColor,
  plateWeights,
} from "../utils/plates";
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

const plateOptions = {
  lbs: plateWeights.lbs.map((weight) => ({
    id: String(weight),
    label: String(weight),
  })),
  kgs: plateWeights.kgs.map((weight) => ({
    id: String(weight),
    label: String(weight),
  })),
};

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
        <View style={styles.headerRow}>
          <Pressable
            style={[styles.backButton, { backgroundColor: colors.card }]}
            onPress={() => router.back()}
          >
            <SymbolView name="chevron.left" size={18} tintColor={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Gym Profile
          </Text>
          <View style={[styles.unitToggle, { backgroundColor: colors.card }]}>
            <Pressable
              style={[
                styles.unitPill,
                unit === "lbs" && { backgroundColor: colors.accent },
              ]}
              onPress={() => setUnit("lbs")}
            >
              <Text
                style={[
                  styles.unitText,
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
                styles.unitPill,
                unit === "kgs" && { backgroundColor: colors.accent },
              ]}
              onPress={() => setUnit("kgs")}
            >
              <Text
                style={[
                  styles.unitText,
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

        <ScrollView showsVerticalScrollIndicator={false}>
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
            {barbells.map((barbell) => {
              const isSelected = selectedBar === barbell.id;
              const unitLabel = unit === "lbs" ? "LBS" : "KG";
              return (
                <Pressable
                  key={barbell.id}
                  onPress={() => setSelectedBar(barbell.id)}
                  style={[
                    styles.barbellCard,
                    { backgroundColor: colors.barbellCard },
                    isSelected && {
                      borderColor: colors.accent,
                      borderWidth: 2,
                      backgroundColor: colors.barbellCardSelected,
                    },
                  ]}
                >
                  {isSelected && (
                    <View
                      style={[
                        styles.selectedTag,
                        { backgroundColor: colors.accent },
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectedTagText,
                          { color: colors.primaryText },
                        ]}
                      >
                        SELECTED
                      </Text>
                    </View>
                  )}

                  <View style={styles.barbellVisual}>
                    <View style={styles.barbellShaft}>
                      {[
                        -20, -5, 10, 25, 40, 55, 70, 85, 100, 115, 130, 145,
                      ].map((offset) => (
                        <View
                          key={offset}
                          style={[styles.barbellShaftTexture, { left: offset }]}
                        />
                      ))}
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
                    <Text
                      style={[styles.barbellWeight, { color: colors.accent }]}
                    >
                      {barbell.weight[unit]}{" "}
                      <Text style={styles.barbellUnit}>{unitLabel}</Text>
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Available Plates
            </Text>
            <View style={[styles.pill, { backgroundColor: colors.card }]}>
              <Text style={[styles.pillText, { color: colors.textSecondary }]}>
                Pairs owned
              </Text>
            </View>
          </View>

          <View style={styles.platesGrid}>
            {plateOptions[unit].map((plate) => {
              const unitUpper = unit === "lbs" ? "LBS" : "KG";
              const plateNum = Number(plate.id);
              const plateColor = getPlateColor(unitUpper, plateNum);
              const textColor = getPlateTextColor(unitUpper, plateNum);

              return (
                <View
                  key={plate.id}
                  style={[
                    styles.plateCard,
                    { backgroundColor: colors.plateCard },
                  ]}
                >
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
                      {plate.label}
                    </Text>
                    <Text
                      style={[
                        styles.plateUnit,
                        { color: textColor, opacity: 0.8 },
                      ]}
                    >
                      {unit.toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.plateControls}>
                    <Pressable
                      style={[
                        styles.controlButton,
                        { backgroundColor: colors.controlButton },
                      ]}
                      onPress={() => updatePlate(plate.id, -1)}
                    >
                      <SymbolView
                        name="minus"
                        size={14}
                        tintColor={colors.textSecondary}
                      />
                    </Pressable>
                    <Text style={[styles.controlValue, { color: colors.text }]}>
                      {plateCounts[unit][plate.id] ?? 0}
                    </Text>
                    <Pressable
                      style={[
                        styles.controlButton,
                        { backgroundColor: colors.accent },
                      ]}
                      onPress={() => updatePlate(plate.id, 1)}
                    >
                      <SymbolView
                        name="plus"
                        size={14}
                        tintColor={colors.primaryText}
                      />
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Warnings
            </Text>
            <View
              style={[
                styles.warningIconWrap,
                {
                  backgroundColor: hideMissingPlatesMessage
                    ? "transparent"
                    : colors.card,
                },
              ]}
              accessible={!hideMissingPlatesMessage}
              accessibilityLabel={
                hideMissingPlatesMessage
                  ? undefined
                  : "Missing plates warning enabled"
              }
              pointerEvents="none"
            >
              {!hideMissingPlatesMessage && (
                <SymbolView
                  name="exclamationmark.triangle.fill"
                  size={14}
                  tintColor={colors.statusWarn}
                />
              )}
            </View>
          </View>
          <Text style={[styles.sectionHint, { color: colors.textSecondary }]}>
            Show a warning when your saved plates cannot match the ideal load.
          </Text>

          <View style={[styles.modeToggle, { backgroundColor: colors.card }]}>
            <Pressable
              style={[
                styles.modePill,
                !hideMissingPlatesMessage && { backgroundColor: colors.accent },
              ]}
              onPress={() => setHideMissingPlatesMessage(false)}
            >
              <Text
                style={[
                  styles.modeText,
                  {
                    color: !hideMissingPlatesMessage
                      ? colors.primaryText
                      : colors.textSecondary,
                  },
                ]}
              >
                SHOW
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.modePill,
                hideMissingPlatesMessage && { backgroundColor: colors.accent },
              ]}
              onPress={() => setHideMissingPlatesMessage(true)}
            >
              <Text
                style={[
                  styles.modeText,
                  {
                    color: hideMissingPlatesMessage
                      ? colors.primaryText
                      : colors.textSecondary,
                  },
                ]}
              >
                HIDE
              </Text>
            </Pressable>
          </View>
        </ScrollView>

        <Pressable
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          onPress={async () => {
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
        >
          <SymbolView
            name="checkmark.circle.fill"
            size={20}
            tintColor={colors.primaryText}
          />
          <Text style={[styles.primaryText, { color: colors.primaryText }]}>
            Save Equipment
          </Text>
        </Pressable>
        <Pressable
          style={styles.secondaryButton}
          onPress={() => {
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
        >
          <Text style={[styles.secondaryText, { color: colors.textSecondary }]}>
            Reset Plate Selection
          </Text>
        </Pressable>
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
  sectionRow: {
    marginTop: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  warningIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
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
  modeToggle: {
    marginTop: 14,
    marginBottom: 8,
    flexDirection: "row",
    borderRadius: 999,
    padding: 3,
    gap: 4,
  },
  modePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  modeText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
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
  primaryButton: {
    marginTop: 18,
    marginBottom: 18,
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
    marginTop: 2,
    marginBottom: 2,
    alignItems: "center",
    paddingVertical: 8,
  },
  secondaryText: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
