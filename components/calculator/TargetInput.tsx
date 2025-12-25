import { StyleSheet, Text, TextInput, View } from "react-native";
import { useThemeColor } from "../../utils/theme";

interface TargetInputProps {
  value: string;
  onChangeText: (text: string) => void;
  unit: "LBS" | "KG";
}

export default function TargetInput({
  value,
  onChangeText,
  unit,
}: TargetInputProps) {
  const colors = useThemeColor();

  return (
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
          onChangeText={onChangeText}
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
  );
}

const styles = StyleSheet.create({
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
});
