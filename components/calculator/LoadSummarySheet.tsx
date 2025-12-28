import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatNumber } from "../../utils/format";
import {
  getPlateColor,
  getPlateSize,
  getPlateTextColor,
  platesByUnit,
} from "../../utils/plates";
import { useThemeColor } from "../../utils/theme";

interface LoadSummarySheetProps {
  unit: "LBS" | "KG";
  platesPerSideCounts: Record<string, number>;
  totalPlatesPerSide: number;
  remaining: number;
}

export default function LoadSummarySheet({
  unit,
  platesPerSideCounts,
  totalPlatesPerSide,
  remaining,
}: LoadSummarySheetProps) {
  const colors = useThemeColor();
  const router = useRouter();
  const unitLabel = unit.toLowerCase();
  const displayPlates = platesByUnit[unit].filter(
    (plate) => (platesPerSideCounts[String(plate)] ?? 0) > 0,
  );

  return (
    <View style={[styles.sheet, { backgroundColor: colors.sheet }]}>
      <View style={styles.sheetHeader}>
        <View style={styles.sheetColumn}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sheetTitle, { color: colors.textSecondary }]}>
              LOAD PER SIDE
            </Text>
            <Text
              style={[styles.sheetSubtitle, { color: colors.textSecondary }]}
            >
              Per-side plate breakdown
            </Text>
          </View>
          {displayPlates.length === 0 ? (
            <Text style={[styles.perSideText, { color: colors.text }]}>
              0 plates
            </Text>
          ) : (
            <>
              <View style={styles.tableHeader}>
                <View style={styles.headerSpacer} />
                <Text
                  style={[styles.headerLabel, { color: colors.textSecondary }]}
                >
                  Plate
                </Text>
                <Text
                  style={[
                    styles.headerLabelRight,
                    { color: colors.textSecondary },
                  ]}
                >
                  Qty
                </Text>
              </View>
              <View style={styles.perSideColumn}>
                {displayPlates.map((plate) => {
                  const size = getPlateSize(unit, plate);
                  const plateColor = getPlateColor(unit, plate);
                  const textColor = getPlateTextColor(unit, plate);
                  const count = platesPerSideCounts[String(plate)] ?? 0;
                  return (
                    <Pressable
                      key={String(plate)}
                      style={({ pressed }) => [
                        styles.rowItem,
                        { opacity: pressed ? 0.85 : 1 },
                      ]}
                      onPress={() =>
                        router.push({
                          pathname: "/calculator/plate-details",
                          params: {
                            weight: String(plate),
                            count: String(count),
                          },
                        })
                      }
                    >
                      <View style={styles.plateColumn}>
                        <View
                          style={[
                            styles.plate,
                            {
                              width: size.width * 0.7,
                              height: size.height * 0.7,
                              backgroundColor: plateColor,
                              borderColor: "rgba(0,0,0,0.1)",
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
                      </View>
                      <View style={styles.rowText}>
                        <Text style={[styles.rowLabel, { color: colors.text }]}>
                          {formatNumber(plate)} {unitLabel}
                        </Text>
                        <Text
                          style={[
                            styles.rowMeta,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {count} per side
                        </Text>
                      </View>
                      <Text style={[styles.countValue, { color: colors.text }]}>
                        {count}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text
                style={[styles.perSideMeta, { color: colors.textSecondary }]}
              >
                {totalPlatesPerSide} plates
              </Text>
            </>
          )}
        </View>
        <View style={styles.sheetColumnRight}>
          <View style={styles.sectionHeaderRight}>
            <Text style={[styles.sheetTitle, { color: colors.textSecondary }]}>
              REM.
            </Text>
            <Text
              style={[styles.sheetSubtitle, { color: colors.textSecondary }]}
            >
              Target delta
            </Text>
          </View>
          <Text style={[styles.remainingText, { color: colors.text }]}>
            {formatNumber(remaining)} {unitLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: 20,
    gap: 16,
    alignItems: "flex-start",
  },
  sectionHeader: {
    gap: 4,
  },
  sectionHeaderRight: {
    alignItems: "flex-end",
    gap: 4,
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
  sheetSubtitle: {
    fontSize: 11,
    fontWeight: "600",
  },
  perSideColumn: {
    marginTop: 8,
    gap: 10,
  },
  tableHeader: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerSpacer: {
    width: 44,
  },
  headerLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    flex: 1,
  },
  headerLabelRight: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    width: 32,
    textAlign: "right",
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
  rowItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  plateColumn: {
    width: 44,
    alignItems: "flex-start",
  },
  plate: {
    borderRadius: 4,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#0b1420",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 3,
  },
  plateLabel: {
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  plateLabelWrap: {
    transform: [{ rotate: "-90deg" }],
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  rowMeta: {
    fontSize: 11,
    fontWeight: "600",
  },
  countValue: {
    fontSize: 15,
    fontWeight: "700",
    width: 32,
    textAlign: "right",
  },
});
