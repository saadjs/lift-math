import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import {
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSettings } from "../context/SettingsContext";
import { formatNumber } from "../utils/format";
import {
  getPlateColor,
  getPlateLabelSize,
  getPlateSize,
  getPlateTextColor,
  platesByUnit,
} from "../utils/plates";
import { useThemeColor } from "../utils/theme";

export default function Calculator() {
  const colors = useThemeColor();
  const settings = useSettings();
  const router = useRouter();
  const [value, setValue] = useState("");

  // Map settings unit (lowercase) to calculator unit (uppercase)
  const unit = settings.unit === "lbs" ? "LBS" : "KG";
  const setUnit = (newUnit: "LBS" | "KG") => {
    settings.setUnit(newUnit === "LBS" ? "lbs" : "kgs");
  };

  const handleInput = (text: string) => {
    let cleaned = text.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      cleaned = `${parts[0]}.${parts.slice(1).join("")}`;
    }
    if (cleaned.startsWith(".")) {
      cleaned = `0${cleaned}`;
    }
    setValue(cleaned);
  };

  const { platesPerSide, remaining, isPerfect, inventoryMissingForIdeal } =
    useMemo(() => {
      const compute = (opts: {
        ignoreInventory: boolean;
      }): {
        platesPerSide: number[];
        remaining: number;
        isPerfect: boolean;
      } => {
        const target = Number.parseFloat(value);
        const targetValue = Number.isFinite(target) ? target : 0;
        const barWeight = settings.barbellWeight;
        const plates = platesByUnit[unit];
        const availableCounts = settings.plateCounts[settings.unit];

        if (targetValue < barWeight) {
          return {
            platesPerSide: [],
            remaining: targetValue - barWeight,
            isPerfect: false,
          };
        }

        let remainingPerSide = (targetValue - barWeight) / 2;
        const perSidePlates: number[] = [];
        const currentInventory = { ...availableCounts };

        plates.forEach((plate) => {
          const needed = Math.floor(remainingPerSide / plate);
          if (needed <= 0) return;

          const availablePairs = opts.ignoreInventory
            ? Number.POSITIVE_INFINITY
            : Math.floor((currentInventory[String(plate)] || 0) / 2);

          const count = Math.min(needed, availablePairs);
          if (count <= 0) return;

          for (let i = 0; i < count; i += 1) {
            perSidePlates.push(plate);
          }
          remainingPerSide -= plate * count;

          if (!opts.ignoreInventory) {
            currentInventory[String(plate)] =
              (currentInventory[String(plate)] || 0) - count * 2;
          }
        });

        const totalPerSide = perSidePlates.reduce(
          (sum, plate) => sum + plate,
          0,
        );
        const totalLoaded = barWeight + totalPerSide * 2;
        const remainingValue = targetValue - totalLoaded;
        const remainingRounded =
          Math.abs(remainingValue) < 0.01 ? 0 : remainingValue;

        return {
          platesPerSide: perSidePlates,
          remaining: remainingRounded,
          isPerfect: remainingRounded === 0,
        };
      };

      const idealResult = compute({ ignoreInventory: true });

      const availableCounts = settings.plateCounts[settings.unit];
      const neededPerSide = idealResult.platesPerSide.reduce(
        (acc, plate) => {
          const key = String(plate);
          acc[key] = (acc[key] ?? 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      const inventoryMissingForIdeal = Object.entries(neededPerSide).some(
        ([plate, perSideCount]) => {
          const neededTotal = perSideCount * 2;
          const availableTotal = availableCounts[plate] ?? 0;
          return neededTotal > availableTotal;
        },
      );

      return {
        ...idealResult,
        inventoryMissingForIdeal,
      };
    }, [
      unit,
      value,
      settings.barbellWeight,
      settings.plateCounts,
      settings.unit,
    ]);

  const barWeight = settings.barbellWeight;
  const unitLabel = unit.toLowerCase();
  const visiblePlates = platesPerSide;

  const totalPlateWidth = visiblePlates.reduce(
    (sum, plate) => sum + getPlateSize(unit, plate).width,
    0,
  );
  const contentWidth = Math.max(340, 60 + totalPlateWidth);

  const statusText = isPerfect
    ? "PERFECT LOAD"
    : remaining < 0
      ? `${formatNumber(Math.abs(remaining))} ${unitLabel} over bar`
      : `${remaining > 0 ? "+" : ""}${formatNumber(
          remaining,
        )} ${unitLabel} from target`;

  const showMissingPlatesMessage =
    !settings.hideMissingPlatesMessage &&
    platesPerSide.length > 0 &&
    inventoryMissingForIdeal;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={[styles.background, { backgroundColor: colors.background }]}>
        <View style={[styles.haloTop, { backgroundColor: colors.haloTop }]} />
        <View
          style={[styles.haloBottom, { backgroundColor: colors.haloBottom }]}
        />
      </View>

      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: colors.textSecondary }]}>
              BARBELL CALCULATOR
            </Text>
            <Pressable
              style={[styles.iconButton, { backgroundColor: colors.card }]}
              onPress={() => router.push("/barbells")}
            >
              <SymbolView
                name="gearshape.fill"
                size={18}
                tintColor={colors.icon}
              />
            </Pressable>
          </View>

          <View style={styles.hero}>
            <Text style={[styles.heroLabel, { color: colors.textSecondary }]}>
              TARGET
            </Text>
            <View
              style={[
                styles.heroInputRow,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.inputBorder,
                },
              ]}
            >
              <TextInput
                value={value}
                onChangeText={handleInput}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                selectionColor={colors.accent}
                style={[styles.heroInput, { color: colors.text }]}
              />
              <Text style={[styles.heroUnit, { color: colors.textSecondary }]}>
                {unit}
              </Text>
            </View>
          </View>

          {showMissingPlatesMessage && (
            <Pressable
              style={styles.noticeRow}
              onPress={() => {
                Alert.alert(
                  "Missing plates",
                  "Your saved plate inventory doesn't have enough plates to match this load.",
                  [{ text: "OK" }],
                );
              }}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Missing plates for this target"
            >
              <SymbolView
                name="exclamationmark.triangle.fill"
                size={18}
                tintColor={colors.statusWarn}
              />
            </Pressable>
          )}

          <View style={styles.controlsRow}>
            <View
              style={[
                styles.unitToggle,
                { backgroundColor: colors.inputBackground },
              ]}
            >
              <Pressable
                style={[
                  styles.unitPill,
                  unit === "LBS" && { backgroundColor: colors.accent },
                ]}
                onPress={() => setUnit("LBS")}
              >
                <Text
                  style={[
                    styles.unitText,
                    {
                      color:
                        unit === "LBS"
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
                  unit === "KG" && { backgroundColor: colors.accent },
                ]}
                onPress={() => setUnit("KG")}
              >
                <Text
                  style={[
                    styles.unitText,
                    {
                      color:
                        unit === "KG"
                          ? colors.primaryText
                          : colors.textSecondary,
                    },
                  ]}
                >
                  KG
                </Text>
              </Pressable>
            </View>
            <Pressable
              style={[
                styles.barPill,
                { backgroundColor: colors.inputBackground },
              ]}
            >
              <SymbolView
                name="arrow.left.and.right"
                size={14}
                tintColor={colors.textSecondary}
              />
              <Text
                style={[styles.barPillText, { color: colors.textSecondary }]}
              >
                Bar: {barWeight}
              </Text>
            </Pressable>
          </View>

          <View style={styles.barbellZone}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
              style={{ width: "100%" }}
            >
              <View
                style={{
                  width: contentWidth,
                  height: 150,
                  justifyContent: "center",
                }}
              >
                <View
                  style={[styles.barbellShaft, { width: contentWidth - 20 }]}
                />
                <View style={styles.collar} />
                <View style={styles.plateStack}>
                  {visiblePlates.map((plate, index) => {
                    const size = getPlateSize(unit, plate);
                    const plateColor = getPlateColor(unit, plate);
                    const textColor = getPlateTextColor(unit, plate);
                    return (
                      <View
                        key={`${plate}-${index}`}
                        style={[
                          styles.plate,
                          {
                            width: size.width,
                            height: size.height,
                            backgroundColor: plateColor,
                            borderColor: "rgba(0,0,0,0.1)",
                          },
                        ]}
                      >
                        <View style={styles.plateLabelWrap}>
                          <Text
                            style={[
                              styles.plateLabel,
                              getPlateLabelSize(unit, plate),
                              {
                                color: textColor,
                              },
                            ]}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.6}
                          >
                            {plate}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            </ScrollView>
          </View>

          <View style={styles.statusRow}>
            <SymbolView
              name={
                isPerfect
                  ? "checkmark.circle.fill"
                  : "exclamationmark.circle.fill"
              }
              size={16}
              tintColor={isPerfect ? colors.accent : colors.statusWarn}
            />
            <Text
              style={[
                styles.statusText,
                { color: isPerfect ? colors.accent : colors.statusWarn },
              ]}
            >
              {statusText}
            </Text>
          </View>

          <View style={[styles.sheet, { backgroundColor: colors.sheet }]}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetColumn}>
                <Text
                  style={[styles.sheetTitle, { color: colors.textSecondary }]}
                >
                  LOAD PER SIDE
                </Text>
                {visiblePlates.length === 0 ? (
                  <Text style={[styles.perSideText, { color: colors.text }]}>
                    0 plates
                  </Text>
                ) : (
                  <>
                    <View style={styles.perSideRow}>
                      {visiblePlates.map((plate, index) => {
                        const size = getPlateSize(unit, plate);
                        const scale = 0.85;
                        const plateColor = getPlateColor(unit, plate);
                        const textColor = getPlateTextColor(unit, plate);
                        return (
                          <View
                            key={`${plate}-${index}`}
                            style={[
                              styles.plate,
                              {
                                width: size.width * scale,
                                height: size.height * scale,
                                backgroundColor: plateColor,
                                borderColor: "rgba(0,0,0,0.1)",
                                marginRight: 4,
                                marginBottom: 4,
                                borderRadius: 2,
                                shadowOpacity: 0.2,
                                elevation: 2,
                              },
                            ]}
                          >
                            <View style={styles.plateLabelWrap}>
                              <Text
                                style={[
                                  styles.plateLabel,
                                  { fontSize: 11 },
                                  {
                                    color: textColor,
                                  },
                                ]}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                minimumFontScale={0.6}
                              >
                                {plate}
                              </Text>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                    <Text
                      style={[
                        styles.perSideMeta,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {platesPerSide.length} plates
                    </Text>
                  </>
                )}
              </View>
              <View style={styles.sheetColumnRight}>
                <Text
                  style={[styles.sheetTitle, { color: colors.textSecondary }]}
                >
                  REM.
                </Text>
                <Text style={[styles.remainingText, { color: colors.text }]}>
                  {formatNumber(remaining)} {unitLabel}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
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
  haloTop: {
    position: "absolute",
    top: -120,
    left: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.5,
  },
  haloBottom: {
    position: "absolute",
    bottom: -160,
    right: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.65,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "600",
  },
  hero: {
    marginTop: 14,
    alignItems: "center",
    gap: 6,
  },
  heroLabel: {
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: "700",
  },
  noticeRow: {
    marginTop: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  heroInputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderWidth: 1,
  },
  heroInput: {
    fontSize: 64,
    fontWeight: "800",
    minWidth: 120,
    textAlign: "center",
    paddingVertical: 0,
  },
  heroUnit: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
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
  barbellZone: {
    marginTop: 8,
    height: 150,
    justifyContent: "center",
  },
  barbellShaft: {
    height: 16,
    borderRadius: 999,
    backgroundColor: "#bcc7d4",
  },
  collar: {
    position: "absolute",
    left: 20,
    width: 18,
    height: 52,
    borderRadius: 2,
    backgroundColor: "#8b949f",
    shadowColor: "#0b1420",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 2,
  },
  plateStack: {
    position: "absolute",
    left: 38,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 40,
  },
  plate: {
    borderRadius: 4,
    borderWidth: 1,
    marginRight: 0,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#0b1420",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 14,
    elevation: 6,
  },
  plateLabel: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  plateLabelWrap: {
    transform: [{ rotate: "-90deg" }],
  },
  statusRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  sheet: {
    marginTop: 10,
    borderRadius: 30,
    paddingTop: 12,
    paddingHorizontal: 18,
    paddingBottom: 20,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    gap: 16,
    alignItems: "flex-start",
  },
  sheetColumn: {
    flex: 1,
  },
  sheetColumnRight: {
    alignItems: "flex-end",
    minWidth: 72,
  },
  sheetTitle: {
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: "700",
  },
  perSideRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  perSideText: {
    fontSize: 14,
    fontWeight: "600",
  },
  perSideMeta: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "600",
  },
  remainingText: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "right",
  },
});
