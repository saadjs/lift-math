import { Platform } from "react-native";

// Native tabs float at the top on iPad; add padding so content starts below.
export const TOP_TABS_OVERLAY_OFFSET =
  Platform.OS === "ios" && Platform.isPad ? 44 : 0;
