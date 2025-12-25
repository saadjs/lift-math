import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, View } from "react-native";
import { formatNumber } from "../../utils/format";
import { useThemeColor } from "../../utils/theme";

interface StatusIndicatorProps {
  isPerfect: boolean;
  remaining: number;
  unitLabel: string;
}

export default function StatusIndicator({
  isPerfect,
  remaining,
  unitLabel,
}: StatusIndicatorProps) {
  const colors = useThemeColor();

  const statusText = isPerfect
    ? "PERFECT LOAD"
    : remaining < 0
      ? `${formatNumber(Math.abs(remaining))} ${unitLabel} over bar`
      : `${remaining > 0 ? "+" : ""}${formatNumber(
          remaining,
        )} ${unitLabel} from target`;

  return (
    <View style={styles.statusRow}>
      <SymbolView
        name={
          isPerfect ? "checkmark.circle.fill" : "exclamationmark.circle.fill"
        }
        size={16}
        tintColor={isPerfect ? colors.accent : colors.statusWarn}
      />
      <Text
        style={[
          styles.statusText,
          { color: isPerfect ? colors.accent : colors.statusWarn },
        ]}
      >
        {statusText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
});
