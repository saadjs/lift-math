import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeColor } from "../utils/theme";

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
  const colors = useThemeColor();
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
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View
        style={[styles.background, { backgroundColor: colors.background }]}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.container,
            { opacity: fade, transform: [{ translateY: rise }] },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            Your first workout in minutes
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Follow three quick steps and we will handle the math.
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, shadowColor: colors.background },
            ]}
          >
            {steps.map((step, index) => (
              <View key={step.title} style={styles.stepRow}>
                <View
                  style={[
                    styles.stepBadge,
                    { backgroundColor: colors.stepBadge },
                  ]}
                >
                  <Text style={[styles.stepNumber, { color: colors.text }]}>
                    {index + 1}
                  </Text>
                </View>
                <View style={styles.stepText}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>
                    {step.title}
                  </Text>
                  <Text
                    style={[
                      styles.stepDescription,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {step.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          <Pressable
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/barbells")}
          >
            <Text style={[styles.primaryText, { color: colors.primaryText }]}>
              Continue
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    paddingBottom: 40,
  },
  container: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "700",
    textAlign: "left",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    marginTop: 26,
    borderRadius: 24,
    padding: 20,
    gap: 18,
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
    minWidth: 32,
    minHeight: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: "700",
  },
  stepText: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
  },
  stepDescription: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
  },
  primaryButton: {
    marginTop: 28,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryText: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
