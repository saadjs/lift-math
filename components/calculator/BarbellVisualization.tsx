import { useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { barbellVisualColors } from "../../utils/barbellVisuals";
import {
  getPlateColor,
  getPlateLabelSize,
  getPlateSize,
  getPlateTextColor,
  platesByUnit,
} from "../../utils/plates";

interface BarbellVisualizationProps {
  unit: "LBS" | "KG";
  platesPerSideCounts: Record<string, number>;
}

export default function BarbellVisualization({
  unit,
  platesPerSideCounts,
}: BarbellVisualizationProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const maxWidth = Math.max(260, width - 80);

  const displayPlates = platesByUnit[unit].reduce(
    (acc, plate) => {
      const count = platesPerSideCounts[String(plate)] ?? 0;
      if (count <= 0) return acc;

      const size = getPlateSize(unit, plate);
      for (let i = 0; i < count; i += 1) {
        if (acc.width + size.width <= maxWidth) {
          acc.items.push({ plate, label: String(plate), count: 1 });
          acc.width += size.width;
        } else {
          const remaining = count - i;
          acc.items.push({
            plate,
            label: `${plate}x${remaining}`,
            count: remaining,
          });
          acc.width += size.width;
          break;
        }
      }
      return acc;
    },
    {
      items: [] as { plate: number; label: string; count: number }[],
      width: 0,
    },
  );

  const totalPlateWidth = displayPlates.items.reduce(
    (sum, item) => sum + getPlateSize(unit, item.plate).width,
    0,
  );
  const contentWidth = Math.max(340, 60 + totalPlateWidth);
  const shaftWidth = contentWidth - 20;
  const collarWidth = 18;
  const collarLeft = 20;
  const plateStackLeft = collarLeft + collarWidth;
  const knurlWidth = collarLeft;
  const shaftTextureOffsets = Array.from(
    { length: Math.ceil(knurlWidth / 20) + 2 },
    (_, index) => -20 + index * 20,
  );

  return (
    <View style={styles.barbellZone}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        style={{ width: "100%" }}
      >
        <View
          style={{
            width: contentWidth,
            height: 150,
            justifyContent: "center",
          }}
        >
          <View style={[styles.barbellShaft, { width: shaftWidth }]}>
            <View style={[styles.barbellKnurl, { width: knurlWidth }]}>
              {shaftTextureOffsets.map((offset) => (
                <View
                  key={offset}
                  style={[styles.barbellShaftTexture, { left: offset }]}
                />
              ))}
            </View>
          </View>
          <View style={[styles.collar, { left: collarLeft }]} />
          <View style={[styles.plateStack, { left: plateStackLeft }]}>
            {displayPlates.items.map((item, index) => {
              const size = getPlateSize(unit, item.plate);
              const plateColor = getPlateColor(unit, item.plate);
              const textColor = getPlateTextColor(unit, item.plate);
              return (
                <Pressable
                  key={`${item.plate}-${index}`}
                  style={({ pressed }) => [
                    styles.plate,
                    {
                      width: size.width,
                      height: size.height,
                      backgroundColor: plateColor,
                      borderColor: "rgba(0,0,0,0.1)",
                      opacity: pressed ? 0.85 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: "/calculator/plate-details",
                      params: {
                        weight: String(item.plate),
                        count: String(item.count),
                      },
                    })
                  }
                >
                  <View style={styles.plateLabelWrap}>
                    <Text
                      style={[
                        styles.plateLabel,
                        getPlateLabelSize(unit, item.plate),
                        {
                          color: textColor,
                        },
                      ]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.6}
                    >
                      {item.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  barbellZone: {
    marginTop: 8,
    height: 150,
    justifyContent: "center",
  },
  barbellShaft: {
    height: 16,
    borderRadius: 5,
    backgroundColor: barbellVisualColors.shaft,
    overflow: "hidden",
    position: "relative",
  },
  barbellKnurl: {
    height: "100%",
    overflow: "hidden",
  },
  barbellShaftTexture: {
    position: "absolute",
    top: -10,
    width: 6,
    height: 40,
    backgroundColor: barbellVisualColors.knurlStripe,
    transform: [{ rotate: "30deg" }],
  },
  collar: {
    position: "absolute",
    width: 18,
    height: 52,
    borderRadius: 2,
    backgroundColor: barbellVisualColors.collar,
    shadowColor: "#0b1420",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 2,
    zIndex: 2,
  },
  plateStack: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 40,
  },
  plate: {
    borderRadius: 4,
    borderWidth: 1,
    marginRight: 0,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#0b1420",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 14,
    elevation: 6,
  },
  plateLabel: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  plateLabelWrap: {
    transform: [{ rotate: "-90deg" }],
  },
});
