export const theme = {
  colors: {
    primary: '#FF6B35',
    background: '#FFFFFF',
    surface: '#F5F5F5',
    border: '#E0E0E0',
    text: {
      primary: '#1A1A1A',
      secondary: '#757575',
      disabled: '#BDBDBD',
      inverse: '#FFFFFF',
    },
    error: '#D32F2F',
    success: '#388E3C',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  typography: {
    size: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 20,
      xl: 24,
      xxl: 32,
    },
    weight: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
    },
  },
  radii: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    round: 9999,
  },
} as const;

export type AppTheme = typeof theme;
