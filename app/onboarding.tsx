import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const steps = [
  {
    title: "Select your barbell",
    description: "Choose the bar you lift with most often.",
  },
  {
    title: "Pick your plates",
    description: "Tell us what plates your gym has.",
  },
  {
    title: "Set your target weight",
    description: "We calculate the perfect load per side.",
  },
];

export default function Cta() {
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(16)).current;
  const router = useRouter();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(rise, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, rise]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.background} />
      <Animated.View
        style={[
          styles.container,
          { opacity: fade, transform: [{ translateY: rise }] },
        ]}
      >
        <Text style={styles.title}>Your first workout in minutes</Text>
        <Text style={styles.subtitle}>
          Follow three quick steps and we will handle the math.
        </Text>
        <View style={styles.card}>
          {steps.map((step, index) => (
            <View key={step.title} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
              </View>
              <View style={styles.stepText}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
            </View>
          ))}
        </View>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/barbells")}
        >
          <Text style={styles.primaryText}>Continue</Text>
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b1420",
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0b1420",
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "700",
    color: "#f4f7fb",
    textAlign: "left",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: "#9eb0c3",
  },
  card: {
    marginTop: 26,
    backgroundColor: "#121f2b",
    borderRadius: 24,
    padding: 20,
    gap: 18,
    shadowColor: "#060a0f",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 26,
    elevation: 10,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#1c3650",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: "700",
    color: "#f4f7fb",
  },
  stepText: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    color: "#f4f7fb",
  },
  stepDescription: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: "#9eb0c3",
  },
  primaryButton: {
    marginTop: 28,
    backgroundColor: "#1976ff",
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f8fbff",
    letterSpacing: 0.2,
  },
});
