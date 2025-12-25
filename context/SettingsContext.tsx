import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { plateWeights } from "../utils/plates";

type Unit = "lbs" | "kgs";

interface SettingsContextType {
  unit: Unit;
  setUnit: (unit: Unit) => void;
  barbellWeight: number;
  setBarbellWeight: (weight: number) => void;
  selectedBarId: string;
  setSelectedBarId: (id: string) => void;
  plateCounts: Record<Unit, Record<string, number>>;
  setPlateCounts: (counts: Record<Unit, Record<string, number>>) => void;
  hideMissingPlatesMessage: boolean;
  setHideMissingPlatesMessage: (hide: boolean) => void;
  onboardingComplete: boolean;
  setOnboardingComplete: (complete: boolean) => void;
  isLoading: boolean;
}

const defaultPlateCounts: Record<Unit, Record<string, number>> = {
  lbs: Object.fromEntries(plateWeights.lbs.map((w) => [String(w), 0])),
  kgs: Object.fromEntries(plateWeights.kgs.map((w) => [String(w), 0])),
};

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [unit, setUnitState] = useState<Unit>("lbs");
  // Initialize with weight that matches default unit (45 lbs = 20 kgs for standard bar)
  const [barbellWeight, setBarbellWeightState] = useState(45);
  const [selectedBarId, setSelectedBarIdState] = useState("standard-45");
  const [plateCounts, setPlateCountsState] =
    useState<Record<Unit, Record<string, number>>>(defaultPlateCounts);
  const [hideMissingPlatesMessage, setHideMissingPlatesMessageState] =
    useState(false);
  const [onboardingComplete, setOnboardingCompleteState] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [
        storedUnit,
        storedBarbell,
        storedBarId,
        storedPlates,
        storedHideMissingPlatesMessage,
        storedOnboarding,
      ] = await Promise.all([
        AsyncStorage.getItem("settings_unit"),
        AsyncStorage.getItem("settings_barbell"),
        AsyncStorage.getItem("settings_bar_id"),
        AsyncStorage.getItem("settings_plates"),
        AsyncStorage.getItem("settings_hide_missing_plates_message"),
        AsyncStorage.getItem("onboarding_complete"),
      ]);

      if (storedUnit) setUnitState(storedUnit as Unit);
      if (storedBarbell) setBarbellWeightState(Number(storedBarbell));
      if (storedBarId) setSelectedBarIdState(storedBarId);
      if (storedPlates) setPlateCountsState(JSON.parse(storedPlates));
      if (storedHideMissingPlatesMessage)
        setHideMissingPlatesMessageState(
          storedHideMissingPlatesMessage === "true",
        );
      if (storedOnboarding === "true") setOnboardingCompleteState(true);
    } catch (e) {
      console.error("Failed to load settings", e);
    } finally {
      setIsLoading(false);
    }
  };

  const setUnit = async (newUnit: Unit) => {
    setUnitState(newUnit);
    await AsyncStorage.setItem("settings_unit", newUnit);
  };

  const setBarbellWeight = async (weight: number) => {
    setBarbellWeightState(weight);
    await AsyncStorage.setItem("settings_barbell", String(weight));
  };

  const setSelectedBarId = async (id: string) => {
    setSelectedBarIdState(id);
    await AsyncStorage.setItem("settings_bar_id", id);
  };

  const setPlateCounts = async (
    counts: Record<Unit, Record<string, number>>,
  ) => {
    setPlateCountsState(counts);
    await AsyncStorage.setItem("settings_plates", JSON.stringify(counts));
  };

  const setHideMissingPlatesMessage = async (hide: boolean) => {
    setHideMissingPlatesMessageState(hide);
    await AsyncStorage.setItem(
      "settings_hide_missing_plates_message",
      String(hide),
    );
  };

  const setOnboardingComplete = async (complete: boolean) => {
    setOnboardingCompleteState(complete);
    await AsyncStorage.setItem("onboarding_complete", String(complete));
  };

  return (
    <SettingsContext.Provider
      value={{
        unit,
        setUnit,
        barbellWeight,
        setBarbellWeight,
        selectedBarId,
        setSelectedBarId,
        plateCounts,
        setPlateCounts,
        hideMissingPlatesMessage,
        setHideMissingPlatesMessage,
        onboardingComplete,
        setOnboardingComplete,
        isLoading,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
