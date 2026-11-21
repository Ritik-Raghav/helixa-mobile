import React, { useId } from 'react'
import { StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native'
import Svg, { Defs, LinearGradient as SvgGradient, Rect, Stop } from 'react-native-svg'

interface LinearGradientProps {
  colors: string[]
  locations?: number[]
  style?: StyleProp<ViewStyle>
}

const RGBA = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/

/** SVG stops take colour and opacity separately. */
function splitAlpha(color: string) {
  const match = RGBA.exec(color)
  if (!match) return { rgb: color, alpha: 1 }
  return { rgb: `rgb(${match[1]}, ${match[2]}, ${match[3]})`, alpha: Number(match[4]) }
}

/** A top-to-bottom gradient drawn with SVG, so no extra native library is needed. */
export default function LinearGradient({ colors, locations, style }: LinearGradientProps) {
  const id = `gradient${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <View pointerEvents="none" style={style}>
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none">
        <Defs>
          <SvgGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {colors.map((color, index) => {
              const { rgb, alpha } = splitAlpha(color)
              return (
                <Stop
                  key={`${color}-${index}`}
                  offset={locations?.[index] ?? index / Math.max(1, colors.length - 1)}
                  stopColor={rgb}
                  stopOpacity={alpha}
                />
              )
            })}
          </SvgGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  )
}
