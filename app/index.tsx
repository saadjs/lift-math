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
import LandingIllustration from "../components/illustrations/LandingIllustration";
import { useSettings } from "../context/SettingsContext";
import { useThemeColor } from "../utils/theme";

export default function Index() {
  const colors = useThemeColor();
  const { onboardingComplete, isLoading } = useSettings();
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroTranslate = useRef(new Animated.Value(18)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (onboardingComplete) {
      router.replace("/calculator");
      return;
    }

    Animated.sequence([
      Animated.parallel([
        Animated.timing(heroOpacity, {
          toValue: 1,
          duration: 520,
          useNativeDriver: true,
        }),
        Animated.timing(heroTranslate, {
          toValue: 0,
          duration: 520,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(ctaOpacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    isLoading,
    onboardingComplete,
    ctaOpacity,
    heroOpacity,
    heroTranslate,
    router,
  ]);

  const handleSkip = () => {
    router.replace("/(tabs)/settings");
  };

  if (isLoading) {
    return null; // Or a splash screen
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={styles.background} />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.hero,
            {
              opacity: heroOpacity,
              transform: [{ translateY: heroTranslate }],
            },
          ]}
        >
          <View
            style={[styles.imageFrame, { backgroundColor: colors.imageFrame }]}
          >
            <View
              style={[
                styles.imageInner,
                { backgroundColor: colors.imageInner },
              ]}
            >
              <LandingIllustration />
            </View>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            Welcome to{" "}
            <Text style={[styles.titleAccent, { color: colors.accent }]}>
              LiftMath
            </Text>
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Load the bar perfectly.{"\n"}Every time.
          </Text>
        </Animated.View>
        <Animated.View style={{ opacity: ctaOpacity }}>
          <Pressable
            style={[styles.ctaButton, { backgroundColor: colors.primary }]}
            onPress={() => router.replace("/onboarding")}
          >
            <Text style={[styles.ctaText, { color: colors.primaryText }]}>
              Get Started
            </Text>
            <SymbolView
              name="arrow.right"
              size={16}
              tintColor={colors.primaryText}
            />
          </Pressable>
          <Pressable style={styles.skipButton} onPress={handleSkip}>
            <Text style={[styles.skipText, { color: colors.textSecondary }]}>
              Skip intro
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
  hero: {
    alignItems: "center",
  },
  imageFrame: {
    width: 256,
    height: 256,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0b0f16",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 24,
    elevation: 12,
  },
  imageInner: {
    width: "100%",
    height: "100%",
    borderRadius: 28,
  },
  title: {
    marginTop: 28,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    textAlign: "center",
  },
  titleAccent: {
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 12,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
  ctaButton: {
    marginTop: 40,
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaText: {
    fontSize: 16,
    letterSpacing: 0.2,
  },
  skipButton: {
    marginTop: 14,
    alignSelf: "center",
    padding: 6,
  },
  skipText: {
    fontSize: 13,
    letterSpacing: 0.2,
  },
});
