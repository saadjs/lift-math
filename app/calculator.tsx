import { useMemo, useState } from "react";
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BarbellVisualization from "../components/calculator/BarbellVisualization";
import CalculatorHeader from "../components/calculator/CalculatorHeader";
import LoadSummarySheet from "../components/calculator/LoadSummarySheet";
import MissingPlatesNotice from "../components/calculator/MissingPlatesNotice";
import StatusIndicator from "../components/calculator/StatusIndicator";
import TargetInput from "../components/calculator/TargetInput";
import UnitAndBarControls from "../components/calculator/UnitAndBarControls";
import { useSettings } from "../context/SettingsContext";
import { getBarbellWeight } from "../utils/barbells";
import { platesByUnit } from "../utils/plates";
import { useThemeColor } from "../utils/theme";

export default function Calculator() {
  const colors = useThemeColor();
  const settings = useSettings();
  const [value, setValue] = useState("");

  // Map settings unit (lowercase) to calculator unit (uppercase)
  const unit = settings.unit === "lbs" ? "LBS" : "KG";
  const setUnit = async (newUnit: "LBS" | "KG") => {
    const newUnitLower = newUnit === "LBS" ? "lbs" : "kgs";
    await settings.setUnit(newUnitLower);
    // Update barbell weight to match the selected bar in the new unit
    const newWeight = getBarbellWeight(settings.selectedBarId, newUnitLower);
    await settings.setBarbellWeight(newWeight);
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
        // Convert uppercase unit to lowercase to match settings.plateCounts keys
        const plateUnit = unit === "LBS" ? "lbs" : "kgs";
        const availableCounts = settings.plateCounts[plateUnit];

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

      const plateUnit = unit === "LBS" ? "lbs" : "kgs";
      const availableCounts = settings.plateCounts[plateUnit];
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
    }, [unit, value, settings.barbellWeight, settings.plateCounts]);

  const barWeight = settings.barbellWeight;
  const unitLabel = unit.toLowerCase();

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
          <CalculatorHeader />

          <TargetInput value={value} onChangeText={handleInput} unit={unit} />

          <MissingPlatesNotice visible={showMissingPlatesMessage} />

          <UnitAndBarControls
            unit={unit}
            onUnitChange={setUnit}
            barWeight={barWeight}
          />

          <BarbellVisualization unit={unit} platesPerSide={platesPerSide} />

          <StatusIndicator
            isPerfect={isPerfect}
            remaining={remaining}
            unitLabel={unitLabel}
          />

          <LoadSummarySheet
            unit={unit}
            platesPerSide={platesPerSide}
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
});
