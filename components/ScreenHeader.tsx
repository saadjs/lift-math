import { StyleSheet, Text, View } from "react-native";
import { useThemeColor } from "../utils/theme";

interface ScreenHeaderProps {
  title: string;
}

export default function ScreenHeader({ title }: ScreenHeaderProps) {
  const colors = useThemeColor();

  return (
    <View style={styles.header}>
      <Text style={[styles.headerTitle, { color: colors.textSecondary }]}>
        {title}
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
