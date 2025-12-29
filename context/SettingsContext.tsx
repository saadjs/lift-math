import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getBarbellWeight } from "../utils/barbells";
import { plateWeights } from "../utils/plates";

type Unit = "lbs" | "kgs";

interface GymProfile {
  id: string;
  name: string;
  unit: Unit;
  barbellWeight: number;
  selectedBarId: string;
  plateCounts: Record<Unit, Record<string, number>>;
  hideMissingPlatesMessage: boolean;
}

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
  profiles: GymProfile[];
  activeProfileId: string;
  setActiveProfileId: (id: string) => void;
  createProfile: (name: string) => void;
  renameProfile: (id: string, name: string) => void;
  deleteProfile: (id: string) => void;
  isLoading: boolean;
}

const SETTINGS_PROFILES_KEY = "settings_profiles";
const SETTINGS_ACTIVE_PROFILE_ID_KEY = "settings_active_profile_id";
export const MAX_GYM_PROFILES = 5;
export const MAX_PROFILE_NAME_LENGTH = 12;

const createEmptyPlateCounts = (): Record<Unit, Record<string, number>> => ({
  lbs: Object.fromEntries(plateWeights.lbs.map((w) => [String(w), 0])),
  kgs: Object.fromEntries(plateWeights.kgs.map((w) => [String(w), 0])),
});

const normalizePlateCounts = (
  counts?: Record<Unit, Record<string, number>>,
): Record<Unit, Record<string, number>> => {
  const empty = createEmptyPlateCounts();
  if (!counts) return empty;
  return {
    lbs: { ...empty.lbs, ...(counts.lbs ?? {}) },
    kgs: { ...empty.kgs, ...(counts.kgs ?? {}) },
  };
};

const createProfileId = () =>
  `profile-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const buildProfile = (overrides: Partial<GymProfile>): GymProfile => {
  const normalizeName = (name?: string) => {
    const trimmed = (name ?? "").trim();
    if (!trimmed) return "Home Gym";
    return trimmed.slice(0, MAX_PROFILE_NAME_LENGTH);
  };
  const unit = overrides.unit ?? "lbs";
  const selectedBarId = overrides.selectedBarId ?? "standard-45";
  const barbellWeight =
    typeof overrides.barbellWeight === "number"
      ? overrides.barbellWeight
      : getBarbellWeight(selectedBarId, unit);

  return {
    id: overrides.id ?? createProfileId(),
    name: normalizeName(overrides.name),
    unit,
    barbellWeight,
    selectedBarId,
    plateCounts: normalizePlateCounts(overrides.plateCounts),
    hideMissingPlatesMessage: overrides.hideMissingPlatesMessage ?? false,
  };
};

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

const initialProfile = buildProfile({});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [profiles, setProfiles] = useState<GymProfile[]>([initialProfile]);
  const [activeProfileId, setActiveProfileIdState] = useState(
    initialProfile.id,
  );
  const [onboardingComplete, setOnboardingCompleteState] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem(SETTINGS_PROFILES_KEY, JSON.stringify(profiles));
  }, [isLoading, profiles]);

  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem(SETTINGS_ACTIVE_PROFILE_ID_KEY, activeProfileId);
  }, [activeProfileId, isLoading]);

  const loadSettings = async () => {
    try {
      const [
        storedProfiles,
        storedActiveProfileId,
        storedUnit,
        storedBarbell,
        storedBarId,
        storedPlates,
        storedHideMissingPlatesMessage,
        storedOnboarding,
      ] = await Promise.all([
        AsyncStorage.getItem(SETTINGS_PROFILES_KEY),
        AsyncStorage.getItem(SETTINGS_ACTIVE_PROFILE_ID_KEY),
        AsyncStorage.getItem("settings_unit"),
        AsyncStorage.getItem("settings_barbell"),
        AsyncStorage.getItem("settings_bar_id"),
        AsyncStorage.getItem("settings_plates"),
        AsyncStorage.getItem("settings_hide_missing_plates_message"),
        AsyncStorage.getItem("onboarding_complete"),
      ]);

      if (storedProfiles) {
        const parsedProfiles = JSON.parse(storedProfiles) as GymProfile[];
        const normalizedProfiles = parsedProfiles.map((profile) =>
          buildProfile(profile),
        );
        const nextActiveId =
          normalizedProfiles.find(
            (profile) => profile.id === storedActiveProfileId,
          )?.id ?? normalizedProfiles[0]?.id;

        if (normalizedProfiles.length > 0 && nextActiveId) {
          setProfiles(normalizedProfiles);
          setActiveProfileIdState(nextActiveId);
        }
      } else {
        const unit = (storedUnit as Unit) ?? "lbs";
        const selectedBarId = storedBarId ?? "standard-45";
        const barbellWeight = storedBarbell
          ? Number(storedBarbell)
          : getBarbellWeight(selectedBarId, unit);
        const plateCounts = storedPlates
          ? normalizePlateCounts(JSON.parse(storedPlates))
          : createEmptyPlateCounts();
        const hideMissingPlatesMessage =
          storedHideMissingPlatesMessage === "true";

        const migratedProfile = buildProfile({
          name: "Home Gym",
          unit,
          barbellWeight,
          selectedBarId,
          plateCounts,
          hideMissingPlatesMessage,
        });

        setProfiles([migratedProfile]);
        setActiveProfileIdState(migratedProfile.id);
      }

      if (storedOnboarding === "true") setOnboardingCompleteState(true);
    } catch (e) {
      console.error("Failed to load settings", e);
    } finally {
      setIsLoading(false);
    }
  };

  const activeProfile = useMemo(
    () =>
      profiles.find((profile) => profile.id === activeProfileId) ??
      profiles[0] ??
      initialProfile,
    [activeProfileId, profiles],
  );

  const updateActiveProfile = (
    updater: (profile: GymProfile) => GymProfile,
  ) => {
    setProfiles((current) => {
      const index = current.findIndex(
        (profile) => profile.id === activeProfileId,
      );
      if (index === -1) return current;
      const next = [...current];
      next[index] = updater(next[index]);
      return next;
    });
  };

  const setUnit = (newUnit: Unit) => {
    updateActiveProfile((profile) => ({
      ...profile,
      unit: newUnit,
      barbellWeight: getBarbellWeight(profile.selectedBarId, newUnit),
    }));
  };

  const setBarbellWeight = (weight: number) => {
    updateActiveProfile((profile) => ({
      ...profile,
      barbellWeight: weight,
    }));
  };

  const setSelectedBarId = (id: string) => {
    updateActiveProfile((profile) => ({
      ...profile,
      selectedBarId: id,
      barbellWeight: getBarbellWeight(id, profile.unit),
    }));
  };

  const setPlateCounts = (counts: Record<Unit, Record<string, number>>) => {
    updateActiveProfile((profile) => ({
      ...profile,
      plateCounts: normalizePlateCounts(counts),
    }));
  };

  const setHideMissingPlatesMessage = (hide: boolean) => {
    updateActiveProfile((profile) => ({
      ...profile,
      hideMissingPlatesMessage: hide,
    }));
  };

  const setOnboardingComplete = async (complete: boolean) => {
    setOnboardingCompleteState(complete);
    await AsyncStorage.setItem("onboarding_complete", String(complete));
  };

  const setActiveProfileId = (id: string) => {
    setActiveProfileIdState(id);
  };

  const getNextProfileName = (current: GymProfile[]) => {
    let index = 1;
    while (current.some((profile) => profile.name === `Gym ${index}`)) {
      index += 1;
    }
    return `Gym ${index}`;
  };

  const normalizeName = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return "";
    return trimmed.slice(0, MAX_PROFILE_NAME_LENGTH);
  };

  const createProfile = (name: string) => {
    const trimmed = normalizeName(name);
    if (!trimmed) return;
    setProfiles((current) => {
      if (current.length >= MAX_GYM_PROFILES) return current;
      const active =
        current.find((profile) => profile.id === activeProfileId) ?? current[0];
      const nextProfile = buildProfile({
        name: trimmed,
        unit: active?.unit ?? "lbs",
        selectedBarId: "standard-45",
        plateCounts: createEmptyPlateCounts(),
        hideMissingPlatesMessage: false,
      });
      setActiveProfileIdState(nextProfile.id);
      return [...current, nextProfile];
    });
  };

  const renameProfile = (id: string, name: string) => {
    const trimmed = normalizeName(name);
    if (!trimmed) return;
    setProfiles((current) =>
      current.map((profile) =>
        profile.id === id ? { ...profile, name: trimmed } : profile,
      ),
    );
  };

  const deleteProfile = (id: string) => {
    setProfiles((current) => {
      if (current.length <= 1) return current;
      const next = current.filter((profile) => profile.id !== id);
      if (id === activeProfileId) {
        setActiveProfileIdState(next[0]?.id ?? "");
      }
      return next.length ? next : current;
    });
  };

  return (
    <SettingsContext.Provider
      value={{
        unit: activeProfile.unit,
        setUnit,
        barbellWeight: activeProfile.barbellWeight,
        setBarbellWeight,
        selectedBarId: activeProfile.selectedBarId,
        setSelectedBarId,
        plateCounts: activeProfile.plateCounts,
        setPlateCounts,
        hideMissingPlatesMessage: activeProfile.hideMissingPlatesMessage,
        setHideMissingPlatesMessage,
        onboardingComplete,
        setOnboardingComplete,
        profiles,
        activeProfileId,
        setActiveProfileId,
        createProfile,
        renameProfile,
        deleteProfile,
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
