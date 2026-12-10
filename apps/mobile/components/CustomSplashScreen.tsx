import React, { useEffect, useRef, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from "react-native"
import Svg, { G, Path } from "react-native-svg"
import { useAppTheme } from "../context/ThemeContext"

const { width, height } = Dimensions.get("window")

interface CustomSplashScreenProps {
  isAppReady: boolean
  onAnimationComplete: () => void
}

// Highly portable, vector SVG version of ExLink's logo that dynamically accepts theme fill colors
function LogoSvg({ color, size = 80 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <G transform="translate(3 0)" fill={color}>
        <Path d="m14.1061 19.6565c5.499-2.6299 9.8025-7.0929 12.2731-12.67168-1.5939-1.67362-3.666-2.86907-5.8975-3.58634l-1.1954-.39848c-.0797.15939-.1594.39849-.1594.55788-1.9127 5.41936-5.8178 9.80262-11.07766 12.27322-3.66599 1.7533-6.37564 4.9412-7.650763 8.7666l-.398477 1.1955c.159391.0797.39848.1593.557871.1593 1.514209.5579 3.028419 1.2752 4.462939 2.1519 1.99238-3.5864 5.18019-6.6148 9.08529-8.4479z" />
        <Path
          d="m37.2173 19.9753c-2.9487 4.463-7.0132 8.0494-12.034 10.4403-4.0645 1.9127-7.1726 5.499-8.6071 9.8026l-.3985 1.3549c1.5142 1.3548 3.3472 2.3909 5.3396 3.0284l1.1955.3985c.0796-.1594.1593-.3985.1593-.5579 1.9127-5.4193 5.8178-9.8026 11.0777-12.2732 3.666-1.7533 6.4553-4.9412 7.6507-8.7666l.3985-1.1954c-1.6736-.4782-3.2675-1.2752-4.7817-2.2316z"
          opacity={0.6}
        />
        <Path
          d="m12.9903 37.4284c1.9924-4.7818 5.6584-8.6869 10.3604-10.9184 4.3035-2.0721 7.8898-5.26 10.3604-9.1651-1.833-1.7533-3.3472-3.7458-4.463-6.1366-2.9487 5.4193-7.571 9.8026-13.2294 12.5123-3.2675 1.5142-5.8974 4.1442-7.49136 7.3321 1.75326 1.6736 3.18786 3.7457 4.30356 6.0569 0 0 .0797.1594.1594.3188z"
          opacity={0.8}
        />
      </G>
    </Svg>
  )
}

export function CustomSplashScreen({
  isAppReady,
  onAnimationComplete,
}: CustomSplashScreenProps) {
  const { colorScheme, selectedVariation } = useAppTheme()
  const themeColors = selectedVariation[colorScheme]

  // Animations states
  const fadeAnim = useRef(new Animated.Value(0)).current // Fade in logo and texts
  const logoScale = useRef(new Animated.Value(0.4)).current // Logo pop in scale
  const textTranslateY = useRef(new Animated.Value(20)).current // Logo slide up
  const pulseAnim = useRef(new Animated.Value(1)).current // Continuous pulse for icon
  const exitAnim = useRef(new Animated.Value(1)).current // Exit animation (fade out and scale up app)

  const [minimumTimeElapsed, setMinimumTimeElapsed] = useState(false)

  // 1. Entrance and Pulse Animations
  useEffect(() => {
    // Parallel entrance of logo scale, fade, and text reveal
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 40,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(textTranslateY, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
    ]).start()

    // Subtle pulsing loop for the P2P sharing icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.12,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start()

    // Minimum display timer (1.5 seconds for visual polish)
    const timer = setTimeout(() => {
      setMinimumTimeElapsed(true)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  // 2. Trigger Exit Animation once both app state is ready and min timer has elapsed
  useEffect(() => {
    if (isAppReady && minimumTimeElapsed) {
      Animated.parallel([
        Animated.timing(exitAnim, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        // Slight scale up to give a zoom-in reveal effect
        Animated.timing(logoScale, {
          toValue: 1.25,
          duration: 500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => {
        onAnimationComplete()
      })
    }
  }, [isAppReady, minimumTimeElapsed])

  // Map scale animations
  const combinedScale = Animated.multiply(logoScale, pulseAnim)

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: themeColors.background,
          opacity: exitAnim,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: textTranslateY }],
          },
        ]}
      >
        {/* Animated Custom Logo View with Pulsing Overlapping Ring Effects */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              transform: [{ scale: combinedScale }],
            },
          ]}
        >
          {/* Overlapping Pulsing Rings for P2P connection visual */}
          <View
            style={[
              styles.pulseRing,
              {
                borderColor: themeColors.primary,
                opacity: 0.15,
                transform: [{ scale: 1.3 }],
              },
            ]}
          />
          <View
            style={[
              styles.pulseRing,
              {
                borderColor: themeColors.primary,
                opacity: 0.08,
                transform: [{ scale: 1.6 }],
              },
            ]}
          />
          <View
            style={[
              styles.iconWrapper,
              {
                backgroundColor: "transparent",
              },
            ]}
          >
            <LogoSvg color={themeColors.primary} size={70} />
          </View>
        </Animated.View>

        {/* Brand Text */}
        <Text style={[styles.title, { color: themeColors.primary }]}>
          ExLink
        </Text>

        {/* Subtitle */}
        <Text
          style={[styles.subtitle, { color: themeColors.onSurfaceVariant }]}
        >
          PREMIUM LOCAL TRANSFER
        </Text>
      </Animated.View>

      {/* Footer loading text / indicator */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: themeColors.outline }]}>
          Connecting devices...
        </Text>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 99999,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoContainer: {
    width: 100,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  pulseRing: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -0.5,
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2.5,
    textAlign: "center",
  },
  footer: {
    position: "absolute",
    bottom: 50,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
})
