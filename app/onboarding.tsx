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
import { useSettings } from "../context/SettingsContext";
import { useThemeColor } from "../utils/theme";

const steps = [
  {
    title: "Build your load",
    description: "Pick plates per side and see the total instantly.",
  },
  {
    title: "Save your equipment",
    description: "Set your default barbell and plate inventory.",
  },
  {
    title: "Hit any target",
    description: "Calculator shows the exact plates to load.",
  },
];

export default function Cta() {
  const colors = useThemeColor();
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(16)).current;
  const router = useRouter();
  const { onboardingComplete, isLoading } = useSettings();

  useEffect(() => {
    if (isLoading) return;
    if (onboardingComplete) {
      router.replace("/calculator");
      return;
    }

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
  }, [fade, rise, isLoading, onboardingComplete, router]);

  const handleContinue = () => {
    router.replace("/(tabs)/settings");
  };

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
            LiftMath setup in minutes
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Follow three quick steps and LiftMath handles the math.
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
            onPress={handleContinue}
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
