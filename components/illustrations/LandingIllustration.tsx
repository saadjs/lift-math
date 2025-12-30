import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { barbellVisualColors } from "../../utils/barbellVisuals";
import {
  getPlateColor,
  getPlateLabelSize,
  getPlateSize,
  getPlateTextColor,
} from "../../utils/plates";

const plates = [45, 35, 25, 10, 5, 2.5];

export default function LandingIllustration() {
  const unit = "LBS" as const;
  const [stageWidth, setStageWidth] = useState(210);
  const shaftWidth = stageWidth;
  const collarWidth = 18;
  const plateScale = 1.2;
  const totalPlateWidth = plates.reduce(
    (sum, plate) => sum + getPlateSize(unit, plate).width * plateScale,
    0,
  );
  const baseSleeveGap = Math.max(0, (shaftWidth - totalPlateWidth) / 2);
  const shiftRight = Math.min(14, baseSleeveGap);
  const plateStartX = Math.max(0, baseSleeveGap + shiftRight);
  const collarX = Math.max(0, plateStartX - collarWidth);

  return (
    <View style={styles.container}>
      <View
        style={styles.stage}
        onLayout={(event) => {
          const nextWidth = event.nativeEvent.layout.width;
          if (nextWidth > 0 && nextWidth !== stageWidth) {
            setStageWidth(nextWidth);
          }
        }}
      >
        <View style={[styles.shaft, { width: shaftWidth }]}>
          <View style={styles.texturedShaft}>
            {[-20, -5, 10, 25, 40, 55].map((offset) => (
              <View
                key={offset}
                style={[styles.texturedStripe, { left: offset }]}
              />
            ))}
          </View>
        </View>
        <View style={[styles.collar, { left: collarX }]} />
        <View style={[styles.plateStack, { left: plateStartX }]}>
          {plates.map((plate, index) => {
            const size = getPlateSize(unit, plate);
            const textColor = getPlateTextColor(unit, plate);
            const fontSize =
              getPlateLabelSize(unit, plate).fontSize * plateScale;
            return (
              <View
                key={`${plate}-${index}`}
                style={[
                  styles.plate,
                  {
                    width: size.width * plateScale,
                    height: size.height * plateScale,
                    backgroundColor: getPlateColor(unit, plate),
                  },
                ]}
              >
                <View style={styles.plateLabelWrap}>
                  <Text
                    style={[styles.plateLabel, { color: textColor, fontSize }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                  >
                    {plate}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stage: {
    width: "100%",
    height: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  shaft: {
    height: 16,
    borderRadius: 0,
    backgroundColor: barbellVisualColors.shaft,
    overflow: "hidden",
  },
  texturedShaft: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 60,
    backgroundColor: barbellVisualColors.shaft,
  },
  texturedStripe: {
    position: "absolute",
    top: -8,
    width: 6,
    height: 28,
    backgroundColor: barbellVisualColors.knurlStripe,
    transform: [{ rotate: "30deg" }],
  },
  collar: {
    position: "absolute",
    width: 18,
    height: 62,
    borderRadius: 2,
    backgroundColor: barbellVisualColors.collar,
    shadowColor: "#0b1420",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 2,
  },
  plateStack: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 0,
  },
  plate: {
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.12)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#0b1420",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 14,
    elevation: 6,
  },
  plateLabelWrap: {
    transform: [{ rotate: "-90deg" }],
  },
  plateLabel: {
    fontWeight: "700",
    letterSpacing: 0.6,
  },
});
