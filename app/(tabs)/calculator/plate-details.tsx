import { Stack, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSettings } from "../../../context/SettingsContext";
import { formatNumber } from "../../../utils/format";
import {
  getPlateColor,
  getPlateLabelSize,
  getPlateTextColor,
  platesByUnit,
} from "../../../utils/plates";
import { useThemeColor } from "../../../utils/theme";

const parseWeights = (raw?: string | string[]) => {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : [raw];
  const parsed = list.flatMap((entry) => {
    if (!entry) return [];
    const trimmed = entry.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const value = JSON.parse(trimmed) as number[] | number;
        return Array.isArray(value) ? value : [value];
      } catch {
        return [];
      }
    }
    return trimmed.split(",");
  });

  return parsed
    .map((value) => Number.parseFloat(String(value)))
    .filter((value) => Number.isFinite(value));
};

export default function PlateDetailsScreen() {
  const colors = useThemeColor();
  const settings = useSettings();
  const params = useLocalSearchParams<{
    weights?: string | string[];
    weight?: string;
    count?: string;
  }>();

  const unit = settings.unit === "lbs" ? "LBS" : "KG";
  const unitLabel = unit.toLowerCase();

  const { orderedWeights, counts, totalPerSide, totalPlates } = useMemo(() => {
    const perSideCounts: Record<string, number> = {};
    const weights = parseWeights(params.weights);
    if (weights.length > 0) {
      weights.forEach((plate) => {
        const key = String(plate);
        perSideCounts[key] = (perSideCounts[key] ?? 0) + 1;
      });
    } else if (params.weight) {
      const count = Math.max(1, Number.parseInt(params.count ?? "1", 10));
      const plateValue = Number.parseFloat(params.weight);
      if (Number.isFinite(plateValue)) {
        perSideCounts[String(plateValue)] = count;
      }
    }

    const unitWeights = platesByUnit[unit];
    const ordered = unitWeights.filter((plate) => perSideCounts[String(plate)]);
    const extras = Object.keys(perSideCounts)
      .map((plate) => Number.parseFloat(plate))
      .filter(
        (plate) =>
          Number.isFinite(plate) &&
          !unitWeights.includes(plate as (typeof unitWeights)[number]),
      );

    const total = Object.entries(perSideCounts).reduce(
      (sum, [plate, count]) => sum + Number(plate) * count,
      0,
    );
    const totalCount = Object.values(perSideCounts).reduce(
      (sum, count) => sum + count,
      0,
    );

    return {
      orderedWeights: [...ordered, ...extras],
      counts: perSideCounts,
      totalPerSide: total,
      totalPlates: totalCount,
    };
  }, [params.count, params.weight, params.weights, unit]);

  const title = (() => {
    if (params.weight && counts[String(params.weight)]) {
      const count = counts[String(params.weight)];
      const noun = count === 1 ? "Plate" : "Plates";
      return `${formatNumber(Number(params.weight))} ${unitLabel} ${noun}`;
    }
    return "Plate Details";
  })();

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["left", "right", "bottom"]}
    >
      <Stack.Screen
        options={{
          title,
          headerBackTitle: "Back",
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { color: colors.text },
        }}
      />
      <View
        style={[styles.background, { backgroundColor: colors.background }]}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.summaryTitle, { color: colors.textSecondary }]}>
            Summary
          </Text>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              Total per side
            </Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {formatNumber(totalPerSide)} {unitLabel}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text
              style={[styles.summaryValue, { color: colors.textSecondary }]}
            >
              Plates selected
            </Text>
            <Text
              style={[styles.summaryValue, { color: colors.textSecondary }]}
            >
              {totalPlates}
            </Text>
          </View>
        </View>

        {orderedWeights.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No plates selected
            </Text>
            <Text style={[styles.emptyCopy, { color: colors.textSecondary }]}>
              Tap a plate in the calculator to view its availability breakdown.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {orderedWeights.map((plate) => {
              const plateColor = getPlateColor(unit, plate);
              const textColor = getPlateTextColor(unit, plate);
              const perSideCount = counts[String(plate)] ?? 0;
              const neededTotal = perSideCount * 2;
              const availableTotal =
                settings.plateCounts[settings.unit][String(plate)] ?? 0;
              const missingCount = Math.max(0, neededTotal - availableTotal);
              const isAvailable = missingCount === 0;

              return (
                <View
                  key={`detail-${plate}`}
                  style={[styles.detailCard, { backgroundColor: colors.card }]}
                >
                  <View style={styles.detailRow}>
                    <View
                      style={[
                        styles.plateSample,
                        {
                          backgroundColor: plateColor,
                          borderColor: "rgba(0,0,0,0.1)",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.plateText,
                          getPlateLabelSize(unit, plate),
                          { color: textColor },
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.6}
                      >
                        {formatNumber(plate)}
                      </Text>
                    </View>
                    <View style={styles.detailText}>
                      <Text
                        style={[styles.detailTitle, { color: colors.text }]}
                      >
                        {formatNumber(plate)} {unitLabel} plate
                      </Text>
                      <Text
                        style={[
                          styles.detailMeta,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Per side: {perSideCount} - Total needed: {neededTotal}
                      </Text>
                      <Text
                        style={[
                          styles.detailMeta,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Available in inventory: {availableTotal}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.statusRow}>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor: isAvailable
                            ? "rgba(25, 118, 255, 0.12)"
                            : "rgba(217, 119, 6, 0.15)",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: isAvailable
                              ? colors.accent
                              : colors.statusWarn,
                          },
                        ]}
                      >
                        {isAvailable
                          ? "Enough plates available"
                          : `Short by ${missingCount} plate${
                              missingCount === 1 ? "" : "s"
                            }`}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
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
    paddingTop: 0,
    gap: 16,
  },
  summaryCard: {
    borderRadius: 20,
    padding: 16,
    gap: 8,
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
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  list: {
    gap: 14,
  },
  detailCard: {
    borderRadius: 22,
    padding: 16,
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  plateSample: {
    width: 64,
    height: 90,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  plateText: {
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  detailText: {
    flex: 1,
    gap: 4,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  detailMeta: {
    fontSize: 12,
    lineHeight: 18,
  },
  statusRow: {
    alignItems: "flex-start",
  },
  statusPill: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 30,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  emptyCopy: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
});
