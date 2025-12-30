import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BarbellVisualization from "../../../components/calculator/BarbellVisualization";
import LoadSummarySheet from "../../../components/calculator/LoadSummarySheet";
import MissingPlatesNotice from "../../../components/calculator/MissingPlatesNotice";
import StatusIndicator from "../../../components/calculator/StatusIndicator";
import TargetInput from "../../../components/calculator/TargetInput";
import { useSettings } from "../../../context/SettingsContext";
import { TOP_TABS_OVERLAY_OFFSET } from "../../../utils/layout";
import { platesByUnit } from "../../../utils/plates";
import { useThemeColor } from "../../../utils/theme";

export default function Calculator() {
  const colors = useThemeColor();
  const settings = useSettings();
  const params = useLocalSearchParams<{ target?: string }>();
  const [value, setValue] = useState("");
  const lastAppliedTarget = useRef<string | null>(null);

  // Map settings unit (lowercase) to calculator unit (uppercase)
  const unit = settings.unit === "lbs" ? "LBS" : "KG";
  const sanitizeInput = (text: string) => {
    let cleaned = text.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      cleaned = `${parts[0]}.${parts.slice(1).join("")}`;
    }
    if (cleaned.startsWith(".")) {
      cleaned = `0${cleaned}`;
    }
    return cleaned;
  };

  const handleInput = (text: string) => {
    setValue(sanitizeInput(text));
  };

  useEffect(() => {
    if (!params.target) return;
    if (typeof params.target !== "string") return;
    if (params.target === lastAppliedTarget.current) return;
    const cleaned = sanitizeInput(params.target);
    if (cleaned) {
      setValue(cleaned);
      lastAppliedTarget.current = params.target;
    }
  }, [params.target]);

  const {
    platesPerSideCounts,
    totalPlatesPerSide,
    remaining,
    isPerfect,
    inventoryMissingForIdeal,
  } = useMemo(() => {
    const compute = (opts: {
      ignoreInventory: boolean;
    }): {
      platesPerSideCounts: Record<string, number>;
      totalPlatesPerSide: number;
      remaining: number;
      isPerfect: boolean;
    } => {
      const target = Number.parseFloat(value);
      const targetValue = Number.isFinite(target) ? target : 0;
      const barWeight = settings.barbellWeight;
      const plates = platesByUnit[unit];
      // Convert uppercase unit to lowercase to match settings.plateCounts keys
      const plateUnit = unit === "LBS" ? "lbs" : "kgs";
      const availableCounts = settings.plateCounts[plateUnit];

      if (targetValue < barWeight) {
        return {
          platesPerSideCounts: {},
          totalPlatesPerSide: 0,
          remaining: targetValue - barWeight,
          isPerfect: false,
        };
      }

      let remainingPerSide = (targetValue - barWeight) / 2;
      const perSideCounts: Record<string, number> = {};
      const currentInventory = { ...availableCounts };

      plates.forEach((plate) => {
        const needed = Math.floor(remainingPerSide / plate);
        if (needed <= 0) return;

        const availablePairs = opts.ignoreInventory
          ? Number.POSITIVE_INFINITY
          : Math.floor((currentInventory[String(plate)] || 0) / 2);

        const count = Math.min(needed, availablePairs);
        if (count <= 0) return;

        perSideCounts[String(plate)] = count;
        remainingPerSide -= plate * count;

        if (!opts.ignoreInventory) {
          currentInventory[String(plate)] =
            (currentInventory[String(plate)] || 0) - count * 2;
        }
      });

      const totalPerSide = Object.entries(perSideCounts).reduce(
        (sum, [plate, count]) => sum + Number(plate) * count,
        0,
      );
      const totalLoaded = barWeight + totalPerSide * 2;
      const remainingValue = targetValue - totalLoaded;
      const remainingRounded =
        Math.abs(remainingValue) < 0.01 ? 0 : remainingValue;
      const totalCount = Object.values(perSideCounts).reduce(
        (sum, count) => sum + count,
        0,
      );

      return {
        platesPerSideCounts: perSideCounts,
        totalPlatesPerSide: totalCount,
        remaining: remainingRounded,
        isPerfect: remainingRounded === 0,
      };
    };

    const idealResult = compute({ ignoreInventory: true });

    const plateUnit = unit === "LBS" ? "lbs" : "kgs";
    const availableCounts = settings.plateCounts[plateUnit];
    const inventoryMissingForIdeal = Object.entries(
      idealResult.platesPerSideCounts,
    ).some(([plate, perSideCount]) => {
      const neededTotal = perSideCount * 2;
      const availableTotal = availableCounts[plate] ?? 0;
      return neededTotal > availableTotal;
    });

    return {
      ...idealResult,
      inventoryMissingForIdeal,
    };
  }, [unit, value, settings.barbellWeight, settings.plateCounts]);

  const unitLabel = unit.toLowerCase();

  const showMissingPlatesMessage =
    !settings.hideMissingPlatesMessage &&
    totalPlatesPerSide > 0 &&
    inventoryMissingForIdeal;
  const topPadding =
    styles.scrollContainer.paddingTop + TOP_TABS_OVERLAY_OFFSET;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View
        style={[styles.background, { backgroundColor: colors.background }]}
      />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContainer,
            { paddingTop: topPadding },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TargetInput value={value} onChangeText={handleInput} unit={unit} />

          <MissingPlatesNotice visible={showMissingPlatesMessage} />

          <BarbellVisualization
            unit={unit}
            platesPerSideCounts={platesPerSideCounts}
          />

          <StatusIndicator
            isPerfect={isPerfect}
            remaining={remaining}
            unitLabel={unitLabel}
          />

          <LoadSummarySheet
            unit={unit}
            platesPerSideCounts={platesPerSideCounts}
            totalPlatesPerSide={totalPlatesPerSide}
            remaining={remaining}
          />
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
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 20,
  },
});
