import { SymbolView } from "expo-symbols";
import { Alert, Pressable, StyleSheet } from "react-native";
import { useThemeColor } from "../../utils/theme";

interface MissingPlatesNoticeProps {
  visible: boolean;
}

export default function MissingPlatesNotice({
  visible,
}: MissingPlatesNoticeProps) {
  const colors = useThemeColor();

  if (!visible) return null;

  return (
    <Pressable
      style={styles.noticeRow}
      onPress={() => {
        Alert.alert(
          "Missing plates",
          "Your saved plate inventory doesn't have enough plates to match this load.",
          [{ text: "OK" }],
        );
      }}
      accessible
      accessibilityRole="button"
      accessibilityLabel="Missing plates for this target"
    >
      <SymbolView
        name="exclamationmark.triangle.fill"
        size={18}
        tintColor={colors.statusWarn}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  noticeRow: {
    marginTop: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});
