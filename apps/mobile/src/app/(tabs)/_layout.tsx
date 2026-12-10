import { Tabs } from "expo-router"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Text,
} from "react-native"
import React, { useEffect, useRef } from "react"
import { useAppTheme } from "@/context/ThemeContext"

type CustomTabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>
>[0]

function CustomTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: CustomTabBarProps) {
  const { selectedVariation, colorScheme } = useAppTheme()
  const themeColors = selectedVariation[colorScheme]
  const { width: windowWidth } = Dimensions.get("window")

  // Tab Bar Width and Padding
  const horizontalPadding = 16
  const tabBarWidth = windowWidth - horizontalPadding * 2
  const numTabs = state.routes.length
  const tabWidth = tabBarWidth / numTabs

  // Animation for the active indicator capsule
  const slideAnim = useRef(new Animated.Value(state.index * tabWidth)).current

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: state.index * tabWidth,
      useNativeDriver: true,
      tension: 100, // Snap and smooth layout
      friction: 10,
    }).start()
  }, [state.index, tabWidth])

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          bottom: insets.bottom > 0 ? insets.bottom : 12,
          backgroundColor: themeColors.elevation?.level2 || themeColors.surface,
          shadowColor: "#000",
          shadowOpacity: colorScheme === "dark" ? 0.35 : 0.08,
        },
      ]}
    >
      {/* Sliding Active Indicator Capsule */}
      <Animated.View
        style={[
          styles.activeIndicator,
          {
            width: tabWidth - 12, // margin inside the tab slot
            transform: [{ translateX: slideAnim }],
            backgroundColor: themeColors.primaryContainer,
          },
        ]}
      />

      {state.routes.map((route, index: number) => {
        const descriptor = descriptors[route.key]
        const options = descriptor?.options ?? {}
        const label =
          typeof options.tabBarLabel === "string"
            ? options.tabBarLabel
            : typeof options.title === "string"
              ? options.title
              : route.name

        const isFocused = state.index === index

        return (
          <CustomTabBarButton
            key={route.key}
            route={route}
            isFocused={isFocused}
            emitter={emitter}
            navigateToTab={navigateToTab}
            themeColors={themeColors}
            label={label}
          />
        )
      })}
    </View>
  )
}

function CustomTabBarButton({
  route,
  isFocused,
  emitter,
  navigateToTab,
  themeColors,
  label,
}: {
  route: CustomTabBarProps["state"]["routes"][number]
  isFocused: boolean
  emitter: CustomTabBarProps["emitter"]
  navigateToTab: CustomTabBarProps["navigateToTab"]
  themeColors: any
  label: string
}) {
  const onPress = () => {
    const event = emitter.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    })

    if (!isFocused && !event.defaultPrevented) {
      navigateToTab(route.key)
    }
  }

  // Scale and Opacity Animations for the Tab Content
  const scaleVal = useRef(new Animated.Value(isFocused ? 1.05 : 0.95)).current
  const opacityVal = useRef(new Animated.Value(isFocused ? 1.0 : 0.65)).current

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleVal, {
        toValue: isFocused ? 1.08 : 0.95,
        useNativeDriver: true,
        tension: 120,
        friction: 9,
      }),
      Animated.timing(opacityVal, {
        toValue: isFocused ? 1.0 : 0.65,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start()
  }, [isFocused])

  const iconName =
    route.name === "receive"
      ? "download"
      : route.name === "send"
        ? "send"
        : "cog"

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={styles.tabButton}
    >
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [{ scale: scaleVal }],
            opacity: opacityVal,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={iconName as any}
          size={22}
          color={
            isFocused
              ? themeColors.onPrimaryContainer
              : themeColors.onSurfaceVariant
          }
        />
        <Text
          style={[
            styles.tabLabel,
            {
              color: isFocused
                ? themeColors.onPrimaryContainer
                : themeColors.onSurfaceVariant,
              fontWeight: isFocused ? "700" : "500",
            },
          ]}
        >
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  )
}

// TabLayout acts as the UI shell defining the application's main bottom navigation bar
export default function TabLayout() {
  return (
    // Expo Router's native Tabs wrapper mapping folder routes explicitly to bottom bar buttons
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
        },
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen
        name="receive"
        options={{
          title: "Receive",
        }}
      />
      <Tabs.Screen
        name="send"
        options={{
          title: "Send",
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: "absolute",
    left: 16,
    right: 16,
    height: 64,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 6,
    paddingHorizontal: 4,
  },
  activeIndicator: {
    position: "absolute",
    height: 48,
    borderRadius: 18,
    top: 7, // Center capsule vertically
    left: 6, // Padding offset
  },
  tabButton: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  tabContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 1,
  },
})
