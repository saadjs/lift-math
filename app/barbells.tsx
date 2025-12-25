import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const barbells = [
  {
    id: "standard-45",
    name: "Standard Barbell",
    weight: { lbs: 45, kgs: 20 },
    imageTone: "#1a2a3a",
  },
  {
    id: "35",
    name: "Standard Bar",
    weight: { lbs: 35, kgs: 15 },
    imageTone: "#1a2330",
  },
  {
    id: "training-25",
    name: "Training Bar",
    weight: { lbs: 25, kgs: 10 },
    imageTone: "#1b2636",
  },
];

const plateOptions = {
  lbs: [
    { id: "45", label: "45" },
    { id: "35", label: "35" },
    { id: "25", label: "25" },
    { id: "10", label: "10" },
    { id: "5", label: "5" },
    { id: "2.5", label: "2.5" },
  ],
  kgs: [
    { id: "25", label: "25" },
    { id: "20", label: "20" },
    { id: "15", label: "15" },
    { id: "10", label: "10" },
    { id: "5", label: "5" },
    { id: "2.5", label: "2.5" },
    { id: "1.25", label: "1.25" },
  ],
};

export default function Barbells() {
  const router = useRouter();
  const [unit, setUnit] = useState<"lbs" | "kgs">("lbs");
  const [selectedBar, setSelectedBar] = useState("standard-45");
  const [plateCounts, setPlateCounts] = useState<
    Record<"lbs" | "kgs", Record<string, number>>
  >({
    lbs: {
      "45": 0,
      "35": 0,
      "25": 0,
      "10": 0,
      "5": 0,
      "2.5": 0,
    },
    kgs: {
      "25": 0,
      "20": 0,
      "15": 0,
      "10": 0,
      "5": 0,
      "2.5": 0,
      "1.25": 0,
    },
  });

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
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.background} />
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <SymbolView name="chevron.left" size={18} tintColor="#f4f7fb" />
          </Pressable>
          <Text style={styles.headerTitle}>Gym Profile</Text>
          <View style={styles.unitToggle}>
            <Pressable
              style={[styles.unitPill, unit === "lbs" && styles.unitPillActive]}
              onPress={() => setUnit("lbs")}
            >
              <Text
                style={[
                  styles.unitText,
                  unit === "lbs" && styles.unitTextActive,
                ]}
              >
                LBS
              </Text>
            </Pressable>
            <Pressable
              style={[styles.unitPill, unit === "kgs" && styles.unitPillActive]}
              onPress={() => setUnit("kgs")}
            >
              <Text
                style={[
                  styles.unitText,
                  unit === "kgs" && styles.unitTextActive,
                ]}
              >
                KGS
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Select Barbell</Text>
          <Text style={styles.sectionHint}>Tap a bar to switch anytime.</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.barbellRow}
          >
            {barbells.map((barbell) => {
              const isSelected = selectedBar === barbell.id;
              const unitLabel = unit === "lbs" ? "lbs" : "kg";
              return (
                <Pressable
                  key={barbell.id}
                  onPress={() => setSelectedBar(barbell.id)}
                  style={[
                    styles.barbellCard,
                    isSelected && styles.barbellCardSelected,
                  ]}
                >
                  <View
                    style={[
                      styles.barbellImage,
                      { backgroundColor: barbell.imageTone },
                    ]}
                  >
                    <View style={styles.barbellImageInner} />
                    {isSelected && (
                      <View style={styles.selectedTag}>
                        <Text style={styles.selectedTagText}>SELECTED</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.barbellLabel}>
                    {barbell.name} {barbell.weight[unit]} {unitLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Available Plates</Text>
            <View style={styles.pill}>
              <Text style={styles.pillText}>Pairs owned</Text>
            </View>
          </View>

          <View style={styles.platesGrid}>
            {plateOptions[unit].map((plate) => (
              <View key={plate.id} style={styles.plateCard}>
                <View style={styles.plateCircle}>
                  <Text style={styles.plateValue}>{plate.label}</Text>
                  <Text style={styles.plateUnit}>{unit.toUpperCase()}</Text>
                </View>
                <View style={styles.plateControls}>
                  <Pressable
                    style={styles.controlButton}
                    onPress={() => updatePlate(plate.id, -1)}
                  >
                    <SymbolView name="minus" size={14} tintColor="#9eb0c3" />
                  </Pressable>
                  <Text style={styles.controlValue}>
                    {plateCounts[unit][plate.id] ?? 0}
                  </Text>
                  <Pressable
                    style={[styles.controlButton, styles.controlButtonActive]}
                    onPress={() => updatePlate(plate.id, 1)}
                  >
                    <SymbolView name="plus" size={14} tintColor="#f4f7fb" />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        <Pressable style={styles.primaryButton}>
          <SymbolView
            name="checkmark.circle.fill"
            size={20}
            tintColor="#f8fbff"
          />
          <Text style={styles.primaryText}>Save Equipment</Text>
        </Pressable>
        <Pressable
          style={styles.secondaryButton}
          onPress={() => {
            setSelectedBar("standard-45");
            setPlateCounts({
              lbs: {
                "45": 0,
                "35": 0,
                "25": 0,
                "10": 0,
                "5": 0,
                "2.5": 0,
              },
              kgs: {
                "25": 0,
                "20": 0,
                "15": 0,
                "10": 0,
                "5": 0,
                "2.5": 0,
                "1.25": 0,
              },
            });
          }}
        >
          <Text style={styles.secondaryText}>Reset selection</Text>
        </Pressable>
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
    backgroundColor: "#141f2b",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#d6dde6",
  },
  unitToggle: {
    flexDirection: "row",
    backgroundColor: "#141f2b",
    borderRadius: 999,
    padding: 3,
    gap: 4,
  },
  unitPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f4f7fb",
  },
  sectionHint: {
    marginTop: 6,
    fontSize: 13,
    color: "#7f94a8",
  },
  barbellRow: {
    marginTop: 16,
    paddingBottom: 12,
    gap: 14,
  },
  barbellCard: {
    width: 240,
    backgroundColor: "#111b27",
    borderRadius: 22,
    padding: 12,
  },
  barbellCardSelected: {
    borderWidth: 1,
    borderColor: "#2b7bff",
    backgroundColor: "#152335",
  },
  barbellImage: {
    height: 110,
    borderRadius: 16,
    backgroundColor: "#1a2a3a",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  barbellImageInner: {
    width: 180,
    height: 56,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  selectedTag: {
    position: "absolute",
    right: 12,
    top: 12,
    backgroundColor: "#2b7bff",
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  selectedTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#f8fbff",
    letterSpacing: 0.6,
  },
  barbellLabel: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "600",
    color: "#f4f7fb",
  },
  sectionRow: {
    marginTop: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pill: {
    backgroundColor: "#141f2b",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#7f94a8",
    letterSpacing: 0.5,
  },
  platesGrid: {
    marginTop: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  plateCard: {
    width: "47%",
    backgroundColor: "#111b27",
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: "center",
  },
  plateCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#0b1420",
    borderWidth: 1,
    borderColor: "#1d2c3a",
    alignItems: "center",
    justifyContent: "center",
  },
  plateValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f4f7fb",
  },
  plateUnit: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#7f94a8",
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
    backgroundColor: "#0f1a26",
    alignItems: "center",
    justifyContent: "center",
  },
  controlButtonActive: {
    backgroundColor: "#2b7bff",
  },
  controlValue: {
    minWidth: 22,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    color: "#f4f7fb",
  },
  primaryButton: {
    marginTop: 18,
    marginBottom: 18,
    backgroundColor: "#1976ff",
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
    color: "#f8fbff",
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
    color: "#7f94a8",
    letterSpacing: 0.2,
  },
});
