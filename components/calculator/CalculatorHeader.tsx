import { StyleSheet, Text, View } from "react-native";
import { useThemeColor } from "../../utils/theme";

export default function CalculatorHeader() {
  const colors = useThemeColor();

  return (
    <View style={styles.header}>
      <Text style={[styles.headerTitle, { color: colors.textSecondary }]}>
        CALCULATOR
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "600",
  },
});
