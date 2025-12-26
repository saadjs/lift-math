import { StyleSheet, Text, View } from "react-native";
import {
  getPlateColor,
  getPlateLabelSize,
  getPlateSize,
  getPlateTextColor,
} from "../../utils/plates";

const plates = [45, 35, 25, 10, 5, 2.5];

export default function LandingIllustration() {
  const unit = "LBS" as const;
  const shaftWidth = 210;
  const collarWidth = 12;
  const totalPlateWidth = plates.reduce(
    (sum, plate) => sum + getPlateSize(unit, plate).width,
    0,
  );
  const plateStartX = Math.max(0, (shaftWidth - totalPlateWidth) / 2 + 8);
  const collarX = Math.max(0, plateStartX - collarWidth);

  return (
    <View style={styles.container}>
      <View style={styles.stage}>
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
            const fontSize = getPlateLabelSize(unit, plate).fontSize;
            return (
              <View
                key={`${plate}-${index}`}
                style={[
                  styles.plate,
                  {
                    width: size.width,
                    height: size.height,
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
    width: 210,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  shaft: {
    height: 12,
    borderRadius: 0,
    backgroundColor: "#bcc7d4",
    overflow: "hidden",
  },
  texturedShaft: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 60,
    backgroundColor: "#374151",
  },
  texturedStripe: {
    position: "absolute",
    top: -8,
    width: 6,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.12)",
    transform: [{ rotate: "30deg" }],
  },
  collar: {
    position: "absolute",
    left: 18,
    width: 12,
    height: 48,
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
    left: 30,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 40,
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
