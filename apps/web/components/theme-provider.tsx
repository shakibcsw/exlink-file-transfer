"use client"

import * as React from "react"
import {
  ThemeProvider as NextThemesProvider,
  useTheme as useNextTheme,
} from "next-themes"

export type Theme = "dark" | "light" | "system"
export type ColorTheme =
  | "zinc"
  | "teal"
  | "emerald"
  | "violet"
  | "blue"
  | "amber"
  | "rose"
  | "random"

interface ColorThemeState {
  colorTheme: ColorTheme
  setColorTheme: (color: ColorTheme) => void
}

const ColorThemeContext = React.createContext<ColorThemeState>({
  colorTheme: "zinc",
  setColorTheme: () => null,
})

function ThemeProvider({
  children,
  defaultColorTheme = "zinc",
  colorStorageKey = "exlink-ui-color",
  ...props
}: React.ComponentProps<typeof NextThemesProvider> & {
  defaultColorTheme?: ColorTheme
  colorStorageKey?: string
}) {
  const [colorTheme, setColorThemeState] = React.useState<ColorTheme>("zinc")
  const [mounted, setMounted] = React.useState(false)

  // Hydrate color theme from localStorage on client mount
  React.useEffect(() => {
    const saved = localStorage.getItem(colorStorageKey) as ColorTheme
    if (saved) {
      setColorThemeState(saved)
    }
    setMounted(true)
  }, [colorStorageKey])

  // Sync color theme classes to document root on mount & change
  React.useEffect(() => {
    if (!mounted) return

    const root = window.document.documentElement
    const colorThemes: ColorTheme[] = [
      "zinc",
      "teal",
      "emerald",
      "violet",
      "blue",
      "amber",
      "rose",
    ]

    // Clean existing theme overrides
    colorThemes.forEach((t) => root.classList.remove(`theme-${t}`))

    let effectiveColor = colorTheme
    if (colorTheme === "random") {
      const available = colorThemes.filter((t) => t !== "zinc")
      effectiveColor = (available[
        Math.floor(Math.random() * available.length)
      ] || "zinc") as ColorTheme
    }

    if (effectiveColor !== "zinc") {
      root.classList.add(`theme-${effectiveColor}`)
    }
  }, [colorTheme, mounted])

  const setColorTheme = (color: ColorTheme) => {
    localStorage.setItem(colorStorageKey, color)
    setColorThemeState(color)
  }

  return (
    <ColorThemeContext.Provider value={{ colorTheme, setColorTheme }}>
      <NextThemesProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
        {...props}
      >
        <ThemeHotkey />
        {children}
      </NextThemesProvider>
    </ColorThemeContext.Provider>
  )
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { resolvedTheme, setTheme } = useNextTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) {
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key.toLowerCase() !== "d") {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      setTheme(resolvedTheme === "dark" ? "light" : "dark")
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [resolvedTheme, setTheme])

  return null
}

// Unified theme hook
export function useTheme(): {
  themes: string[]
  forcedTheme?: string
  setTheme: React.Dispatch<React.SetStateAction<string>>
  theme?: string
  resolvedTheme?: string
  systemTheme?: "light" | "dark"
  colorTheme: ColorTheme
  setColorTheme: (color: ColorTheme) => void
} {
  const nextTheme = useNextTheme()
  const { colorTheme, setColorTheme } = React.useContext(ColorThemeContext)

  return {
    ...nextTheme,
    colorTheme,
    setColorTheme,
  }
}

export { ThemeProvider }
