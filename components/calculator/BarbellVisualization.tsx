import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  getPlateColor,
  getPlateLabelSize,
  getPlateSize,
  getPlateTextColor,
} from "../../utils/plates";

interface BarbellVisualizationProps {
  unit: "LBS" | "KG";
  platesPerSide: number[];
}

export default function BarbellVisualization({
  unit,
  platesPerSide,
}: BarbellVisualizationProps) {
  const visiblePlates = platesPerSide;

  const totalPlateWidth = visiblePlates.reduce(
    (sum, plate) => sum + getPlateSize(unit, plate).width,
    0,
  );
  const contentWidth = Math.max(340, 60 + totalPlateWidth);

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
          <View style={[styles.barbellShaft, { width: contentWidth - 20 }]} />
          <View style={styles.collar} />
          <View style={styles.plateStack}>
            {visiblePlates.map((plate, index) => {
              const size = getPlateSize(unit, plate);
              const plateColor = getPlateColor(unit, plate);
              const textColor = getPlateTextColor(unit, plate);
              return (
                <View
                  key={`${plate}-${index}`}
                  style={[
                    styles.plate,
                    {
                      width: size.width,
                      height: size.height,
                      backgroundColor: plateColor,
                      borderColor: "rgba(0,0,0,0.1)",
                    },
                  ]}
                >
                  <View style={styles.plateLabelWrap}>
                    <Text
                      style={[
                        styles.plateLabel,
                        getPlateLabelSize(unit, plate),
                        {
                          color: textColor,
                        },
                      ]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.6}
                    >
                      {plate}
                    </Text>
                  </View>
                </View>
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
    borderRadius: 999,
    backgroundColor: "#bcc7d4",
  },
  collar: {
    position: "absolute",
    left: 20,
    width: 18,
    height: 52,
    borderRadius: 2,
    backgroundColor: "#8b949f",
    shadowColor: "#0b1420",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 2,
  },
  plateStack: {
    position: "absolute",
    left: 38,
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
