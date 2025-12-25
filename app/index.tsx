import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroTranslate = useRef(new Animated.Value(18)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const router = useRouter();

  useEffect(() => {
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
  }, [ctaOpacity, heroOpacity, heroTranslate]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.background}>
        <View style={styles.haloTop} />
        <View style={styles.haloBottom} />
      </View>
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.hero,
            {
              opacity: heroOpacity,
              transform: [{ translateY: heroTranslate }],
            },
          ]}
        >
          <View style={styles.imageFrame}>
            <View style={styles.imageInner} />
          </View>
          <Text style={styles.title}>
            Welcome to{" "}
            <Text style={styles.titleAccent}>Barbell{"\n"}Loader</Text>
          </Text>
          <Text style={styles.subtitle}>
            Load the bar perfectly.{"\n"}Every time.
          </Text>
        </Animated.View>
        <Animated.View style={{ opacity: ctaOpacity }}>
          <Pressable
            style={styles.ctaButton}
            onPress={() => router.push("/onboarding")}
          >
            <Text style={styles.ctaText}>Get Started</Text>
            <SymbolView name="arrow.right" size={16} tintColor="#f8fbff" />
          </Pressable>
          <Pressable
            style={styles.skipButton}
            onPress={() => router.push("/barbells")}
          >
            <Text style={styles.skipText}>Skip intro</Text>
          </Pressable>
        </Animated.View>
      </View>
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
  },
  haloTop: {
    position: "absolute",
    top: -120,
    left: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#1a3a52",
    opacity: 0.5,
  },
  haloBottom: {
    position: "absolute",
    bottom: -140,
    right: -90,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#102a3b",
    opacity: 0.65,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  hero: {
    alignItems: "center",
  },
  imageFrame: {
    width: 256,
    height: 256,
    borderRadius: 28,
    backgroundColor: "#1a2a38",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0b0f16",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 24,
    elevation: 12,
  },
  imageInner: {
    width: 210,
    height: 210,
    borderRadius: 22,
    backgroundColor: "#2db1c6",
  },
  title: {
    marginTop: 28,
    fontSize: 30,
    lineHeight: 36,
    color: "#f4f7fb",
    fontWeight: "800",
    textAlign: "center",
  },
  titleAccent: {
    color: "#2b7bff",
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 12,
    fontSize: 16,
    lineHeight: 24,
    color: "#9eb0c3",
    textAlign: "center",
  },
  ctaButton: {
    marginTop: 40,
    backgroundColor: "#1976ff",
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
    color: "#f8fbff",
    letterSpacing: 0.2,
  },
  skipButton: {
    marginTop: 14,
    alignSelf: "center",
    padding: 6,
  },
  skipText: {
    fontSize: 13,
    color: "#7f94a8",
    letterSpacing: 0.2,
  },
});
