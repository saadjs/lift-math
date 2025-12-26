import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColor } from "../../utils/theme";

export default function CalculatorHeader() {
  const colors = useThemeColor();
  const router = useRouter();

  return (
    <View style={styles.header}>
      <Text style={[styles.headerTitle, { color: colors.textSecondary }]}>
        LIFTMATH CALCULATOR
      </Text>
      <Pressable
        style={[styles.iconButton, { backgroundColor: colors.card }]}
        onPress={() => router.push("/barbells")}
      >
        <SymbolView name="gearshape.fill" size={18} tintColor={colors.icon} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "600",
  },
});
