import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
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
    icon: "square.stack.3d.up",
  },
  {
    title: "Save each gym",
    description: "Store different plate inventories for every location.",
    icon: "building.2.crop.circle",
  },
  {
    title: "Hit any target",
    description: "Calculator shows the exact plates to load.",
    icon: "scope",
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
          <View style={styles.titleRow}>
            <View
              style={[styles.titleIcon, { backgroundColor: colors.accent }]}
            >
              <SymbolView
                name="figure.strengthtraining.traditional"
                size={20}
                tintColor={colors.primaryText}
              />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              LiftMath setup in minutes
            </Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Follow three quick steps and LiftMath handles the math.
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, shadowColor: colors.background },
            ]}
          >
            {steps.map((step) => (
              <View key={step.title} style={styles.stepRow}>
                <View
                  style={[
                    styles.stepBadge,
                    { backgroundColor: colors.stepBadge },
                  ]}
                >
                  <SymbolView
                    name={step.icon}
                    size={16}
                    tintColor={colors.text}
                  />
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
    gap: 20,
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  titleIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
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
