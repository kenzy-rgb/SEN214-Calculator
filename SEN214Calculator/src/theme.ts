export const theme = {
  colors: {
    background: '#0B1622',      // Deep Ocean background
    surface: '#142D4C',         // Deep Ocean key/surface background
    border: '#1E3A5F',          // Deep Ocean subtle border
    text: '#D4E4F7',            // High contrast text
    textMuted: '#6888A8',       // Muted text for live preview and expression
    accent: '#FFC43D',          // Amber Gold (lightened 10% for dark background readability)
    accentPressed: '#E0A320',   // Amber Gold pressed state color
    keyBackgroundPressed: '#1B3C66', // Pressed state for regular keys
    error: '#FF6B6B',           // Soft Red for errors
    overlay: 'rgba(5, 11, 18, 0.85)', // Semi-transparent modal overlay
    white: '#FFFFFF',
  },
  fonts: {
    regular: 'DMSans_400Regular',
    medium: 'DMSans_500Medium',
    bold: 'DMSans_700Bold',
  },
  keyShape: {
    borderRadius: 14,
    gap: 4,
    shadow: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 4,
      elevation: 4,
    },
  },
  layout: {
    padding: 12,
  },
  display: {
    gradientColors: ['rgba(255, 196, 61, 0.1)', '#0B1622'] as const,
  },
};
