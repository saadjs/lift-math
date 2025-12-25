import { StyleSheet, Text, View } from "react-native";
import { formatNumber } from "../../utils/format";
import {
  getPlateColor,
  getPlateSize,
  getPlateTextColor,
} from "../../utils/plates";
import { useThemeColor } from "../../utils/theme";

interface LoadSummarySheetProps {
  unit: "LBS" | "KG";
  platesPerSide: number[];
  remaining: number;
}

export default function LoadSummarySheet({
  unit,
  platesPerSide,
  remaining,
}: LoadSummarySheetProps) {
  const colors = useThemeColor();
  const unitLabel = unit.toLowerCase();
  const visiblePlates = platesPerSide;

  return (
    <View style={[styles.sheet, { backgroundColor: colors.sheet }]}>
      <View style={styles.sheetHeader}>
        <View style={styles.sheetColumn}>
          <Text style={[styles.sheetTitle, { color: colors.textSecondary }]}>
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
                style={[styles.perSideMeta, { color: colors.textSecondary }]}
              >
                {platesPerSide.length} plates
              </Text>
            </>
          )}
        </View>
        <View style={styles.sheetColumnRight}>
          <Text style={[styles.sheetTitle, { color: colors.textSecondary }]}>
            REM.
          </Text>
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
  plate: {
    borderRadius: 4,
    borderWidth: 1,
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
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  plateLabelWrap: {
    transform: [{ rotate: "-90deg" }],
  },
});
