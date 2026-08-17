import { useColorScheme } from 'react-native';

export type ColorSchemeName = 'light' | 'dark';

export const palettes = {
  light: {
    bg: '#F3EFE6',
    surface: '#FFFCF6',
    surfaceAlt: '#E8E1D4',
    text: '#1B1712',
    muted: '#6E675C',
    border: '#D5CCBE',
    accent: '#0F7A62',
    accentMuted: '#D4EEE6',
    star: '#C47B17',
    danger: '#B42318',
    onAccent: '#F4FFF9',
  },
  dark: {
    bg: '#12100E',
    surface: '#1C1916',
    surfaceAlt: '#26221E',
    text: '#F4EEE6',
    muted: '#A3988A',
    border: '#3A342C',
    accent: '#3DDC97',
    accentMuted: '#16382C',
    star: '#F0B429',
    danger: '#FF7A70',
    onAccent: '#062117',
  },
} as const;

export type Colors = (typeof palettes)[ColorSchemeName];

export function useAppTheme(): { scheme: ColorSchemeName; colors: Colors } {
  const scheme: ColorSchemeName = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: palettes[scheme] };
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;
