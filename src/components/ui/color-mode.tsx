
import type { IconButtonProps, SpanProps } from "@chakra-ui/react"
import {
  ClientOnly,
  IconButton,
  Skeleton,
  Span,
} from "@chakra-ui/react"
import * as React from "react"
import { LuMoon, LuSun } from "react-icons/lu"

export type ColorMode = "light" | "dark"

interface ColorModeContextValue {
  colorMode: ColorMode
  setColorMode: (colorMode: ColorMode) => void
  toggleColorMode: () => void
}

const ColorModeContext =
  React.createContext<ColorModeContextValue | undefined>(undefined)

export interface ColorModeProviderProps {
  children: React.ReactNode
}

export function ColorModeProvider({
  children,
}: ColorModeProviderProps) {
  const [colorMode, setColorModeState] =
    React.useState<ColorMode>("light")

  // Load saved theme
  React.useEffect(() => {
    const savedTheme = localStorage.getItem("ems-color-mode")

    if (savedTheme === "light" || savedTheme === "dark") {
      setColorModeState(savedTheme)
    }
  }, [])

  // Apply theme to the document
  React.useEffect(() => {
    document.documentElement.classList.remove("light", "dark")
    document.documentElement.classList.add(colorMode)
    document.documentElement.style.colorScheme = colorMode
  }, [colorMode])

  const setColorMode = (mode: ColorMode) => {
    setColorModeState(mode)
    localStorage.setItem("ems-color-mode", mode)
  }

  const toggleColorMode = () => {
    setColorMode(colorMode === "dark" ? "light" : "dark")
  }

  const value = React.useMemo(
    () => ({
      colorMode,
      setColorMode,
      toggleColorMode,
    }),
    [colorMode]
  )

  return (
    <ColorModeContext.Provider value={value}>
      {children}
    </ColorModeContext.Provider>
  )
}

export function useColorMode(): ColorModeContextValue {
  const context = React.useContext(ColorModeContext)

  if (!context) {
    throw new Error(
      "useColorMode must be used within ColorModeProvider"
    )
  }

  return context
}

export function useColorModeValue<T>(
  light: T,
  dark: T
): T {
  const { colorMode } = useColorMode()
  return colorMode === "dark" ? dark : light
}

export function ColorModeIcon() {
  const { colorMode } = useColorMode()

  return colorMode === "dark" ? <LuMoon /> : <LuSun />
}

interface ColorModeButtonProps
  extends Omit<IconButtonProps, "aria-label"> {}

export const ColorModeButton = React.forwardRef<
  HTMLButtonElement,
  ColorModeButtonProps
>(function ColorModeButton(props, ref) {
  const { toggleColorMode } = useColorMode()

  return (
    <ClientOnly fallback={<Skeleton boxSize="9" />}>
      <IconButton
        onClick={toggleColorMode}
        variant="ghost"
        aria-label="Toggle color mode"
        size="sm"
        ref={ref}
        {...props}
        css={{
          _icon: {
            width: "5",
            height: "5",
          },
        }}
      >
        <ColorModeIcon />
      </IconButton>
    </ClientOnly>
  )
})

export const LightMode = React.forwardRef<
  HTMLSpanElement,
  SpanProps
>(function LightMode(props, ref) {
  return (
    <Span
      color="fg"
      display="contents"
      className="chakra-theme light"
      colorPalette="gray"
      colorScheme="light"
      ref={ref}
      {...props}
    />
  )
})

export const DarkMode = React.forwardRef<
  HTMLSpanElement,
  SpanProps
>(function DarkMode(props, ref) {
  return (
    <Span
      color="fg"
      display="contents"
      className="chakra-theme dark"
      colorPalette="gray"
      colorScheme="dark"
      ref={ref}
      {...props}
    />
  )
})
