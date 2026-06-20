/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    // Patch react-native's mockComponent to handle React-19 arrow-function
    // forwardRef components (prototype === undefined → guard the constructor check).
    'react-native/jest/mockComponent': '<rootDir>/jest/mockComponent.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|styled-components|immer)',
  ],
  // Exclude .d.ts ambient declaration files from test discovery.
  testPathIgnorePatterns: ['/node_modules/', '\\.d\\.ts$'],
};
