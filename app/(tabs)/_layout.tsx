import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";
import { useThemeColor } from "../../utils/theme";

export default function TabsLayout() {
  const colors = useThemeColor();

  return (
    <NativeTabs
      backgroundColor={colors.card}
      iconColor={{ default: colors.textSecondary, selected: colors.text }}
      labelStyle={{
        default: {
          color: colors.textSecondary,
          fontSize: 11,
          fontWeight: "600",
        },
        selected: {
          color: colors.text,
          fontSize: 11,
          fontWeight: "700",
        },
      }}
      disableTransparentOnScrollEdge
    >
      <NativeTabs.Trigger name="calculator">
        <Icon sf={{ default: "function", selected: "function" }} />
        <Label>Calculator</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="builder">
        <Icon sf={{ default: "scalemass", selected: "scalemass.fill" }} />
        <Label>Builder</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <Icon sf={{ default: "gearshape", selected: "gearshape.fill" }} />
        <Label>Settings</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
