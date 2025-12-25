import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import {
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
import { formatNumber } from "../utils/format";
import { getPlateLabelSize, getPlateSize, platesByUnit } from "../utils/plates";

export default function Calculator() {
  const [unit, setUnit] = useState<"LBS" | "KG">("LBS");
  const [value, setValue] = useState("225");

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

  const { platesPerSide, remaining, isPerfect } = useMemo(() => {
    const target = Number.parseFloat(value);
    const targetValue = Number.isFinite(target) ? target : 0;
    const barWeight = unit === "LBS" ? 45 : 20;
    const plates = platesByUnit[unit];

    if (targetValue < barWeight) {
      return {
        platesPerSide: [] as number[],
        remaining: targetValue - barWeight,
        isPerfect: false,
      };
    }

    let perSideTarget = (targetValue - barWeight) / 2;
    let remainingPerSide = perSideTarget;
    const perSidePlates: number[] = [];

    plates.forEach((plate) => {
      const count = Math.floor(remainingPerSide / plate);
      if (count > 0) {
        for (let i = 0; i < count; i += 1) {
          perSidePlates.push(plate);
        }
        remainingPerSide -= plate * count;
      }
    });

    const totalPerSide = perSidePlates.reduce((sum, plate) => sum + plate, 0);
    const totalLoaded = barWeight + totalPerSide * 2;
    const remainingValue = targetValue - totalLoaded;
    const remainingRounded =
      Math.abs(remainingValue) < 0.01 ? 0 : remainingValue;

    return {
      platesPerSide: perSidePlates,
      remaining: remainingRounded,
      isPerfect: remainingRounded === 0,
    };
  }, [unit, value]);

  const barWeight = unit === "LBS" ? 45 : 20;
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.background}>
        <View style={styles.haloTop} />
        <View style={styles.haloBottom} />
      </View>
      <View style={styles.container}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View>
            <View style={styles.header}>
              <Pressable style={styles.iconButton}>
                <SymbolView
                  name="line.3.horizontal"
                  size={18}
                  tintColor="#d6dde6"
                />
              </Pressable>
              <Text style={styles.headerTitle}>BARBELL CALCULATOR</Text>
              <Pressable style={styles.iconButton}>
                <SymbolView
                  name="gearshape.fill"
                  size={18}
                  tintColor="#d6dde6"
                />
              </Pressable>
            </View>

            <View style={styles.hero}>
              <Text style={styles.heroLabel}>TARGET</Text>
              <View style={styles.heroInputRow}>
                <TextInput
                  value={value}
                  onChangeText={handleInput}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#3d4d5e"
                  selectionColor="#2b7bff"
                  style={styles.heroInput}
                />
                <Text style={styles.heroUnit}>{unit}</Text>
              </View>
            </View>

            <View style={styles.controlsRow}>
              <View style={styles.unitToggle}>
                <Pressable
                  style={[
                    styles.unitPill,
                    unit === "LBS" && styles.unitPillActive,
                  ]}
                  onPress={() => setUnit("LBS")}
                >
                  <Text
                    style={[
                      styles.unitText,
                      unit === "LBS" && styles.unitTextActive,
                    ]}
                  >
                    LBS
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.unitPill,
                    unit === "KG" && styles.unitPillActive,
                  ]}
                  onPress={() => setUnit("KG")}
                >
                  <Text
                    style={[
                      styles.unitText,
                      unit === "KG" && styles.unitTextActive,
                    ]}
                  >
                    KG
                  </Text>
                </Pressable>
              </View>
              <Pressable style={styles.barPill}>
                <SymbolView
                  name="arrow.left.and.right"
                  size={14}
                  tintColor="#9eb0c3"
                />
                <Text style={styles.barPillText}>Bar: {barWeight}</Text>
              </Pressable>
            </View>
          </View>
        </TouchableWithoutFeedback>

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
                  const isAccent = index === 0;
                  return (
                    <View
                      key={`${plate}-${index}`}
                      style={[
                        styles.plate,
                        {
                          width: size.width,
                          height: size.height,
                          backgroundColor: isAccent ? "#2b7bff" : "#1c252f",
                          borderColor: isAccent ? "#1b4aa5" : "#0f1821",
                        },
                      ]}
                    >
                      <View style={styles.plateLabelWrap}>
                        <Text
                          style={[
                            styles.plateLabel,
                            getPlateLabelSize(unit, plate),
                            isAccent && styles.plateLabelAccent,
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
            tintColor={isPerfect ? "#2b7bff" : "#f6c24a"}
          />
          <Text
            style={[styles.statusText, !isPerfect && styles.statusTextWarn]}
          >
            {statusText}
          </Text>
        </View>

        <View style={styles.sheet}>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetColumn}>
                <Text style={styles.sheetTitle}>LOAD PER SIDE</Text>
                {visiblePlates.length === 0 ? (
                  <Text style={styles.perSideText}>0 plates</Text>
                ) : (
                  <>
                    <View style={styles.perSideRow}>
                      {visiblePlates.map((plate, index) => {
                        const size = getPlateSize(unit, plate);
                        const scale = 0.85;
                        const isAccent = index === 0;
                        return (
                          <View
                            key={`${plate}-${index}`}
                            style={[
                              styles.plate,
                              {
                                width: size.width * scale,
                                height: size.height * scale,
                                backgroundColor: isAccent
                                  ? "#2b7bff"
                                  : "#1c252f",
                                borderColor: isAccent ? "#1b4aa5" : "#0f1821",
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
                                  isAccent && styles.plateLabelAccent,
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
                    <Text style={styles.perSideMeta}>
                      {platesPerSide.length} plates
                    </Text>
                  </>
                )}
              </View>
              <View style={styles.sheetColumnRight}>
                <Text style={styles.sheetTitle}>REM.</Text>
                <Text style={styles.remainingText}>
                  {formatNumber(remaining)} {unitLabel}
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b1420",
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0b1420",
  },
  haloTop: {
    position: "absolute",
    top: -120,
    left: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#163042",
    opacity: 0.5,
  },
  haloBottom: {
    position: "absolute",
    bottom: -160,
    right: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#102233",
    opacity: 0.65,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 6,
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
    backgroundColor: "#111b27",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 12,
    letterSpacing: 2,
    color: "#7f94a8",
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
    color: "#7f94a8",
    fontWeight: "700",
  },
  heroInputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    backgroundColor: "#111b27",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#1e2a37",
  },
  heroInput: {
    fontSize: 64,
    fontWeight: "800",
    color: "#f4f7fb",
    minWidth: 120,
    textAlign: "center",
    paddingVertical: 0,
  },
  heroUnit: {
    fontSize: 16,
    fontWeight: "700",
    color: "#9eb0c3",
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
    backgroundColor: "#111b27",
    borderRadius: 999,
    padding: 3,
  },
  unitPill: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  unitPillActive: {
    backgroundColor: "#2b7bff",
  },
  unitText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7f94a8",
    letterSpacing: 0.6,
  },
  unitTextActive: {
    color: "#f8fbff",
  },
  barPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#111b27",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  barPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#9eb0c3",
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
    backgroundColor: "#1b2634",
    borderWidth: 1,
    borderColor: "#0f1821",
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
    color: "#566374",
    letterSpacing: 0.6,
  },
  plateLabelWrap: {
    transform: [{ rotate: "-90deg" }],
  },
  plateLabelAccent: {
    color: "#e8f1ff",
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
    color: "#2b7bff",
    letterSpacing: 1,
  },
  statusTextWarn: {
    color: "#f6c24a",
  },
  sheet: {
    marginTop: 10,
    backgroundColor: "#121f2b",
    borderRadius: 30,
    paddingTop: 12,
    paddingHorizontal: 18,
    paddingBottom: 20,
    flex: 1,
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
    color: "#7f94a8",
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
    color: "#f4f7fb",
    fontWeight: "600",
  },
  perSideMeta: {
    marginTop: 6,
    fontSize: 12,
    color: "#9eb0c3",
    fontWeight: "600",
  },
  remainingText: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "700",
    color: "#f4f7fb",
    textAlign: "right",
  },
});
