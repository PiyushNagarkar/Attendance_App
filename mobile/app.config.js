export default ({ config }) => ({
  ...config,
  name: 'Attendly Campus',
  slug: 'attendly-campus',
  scheme: 'attendlycampus',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  newArchEnabled: true,
  ios: {
    ...config.ios,
    bundleIdentifier: 'com.piyush.attendlycampus',
    supportsTablet: false,
    googleServicesFile: './GoogleService-Info.plist',
    config: { usesNonExemptEncryption: false },
    entitlements: {
      'com.apple.developer.devicecheck.appattest-environment': 'production',
    },
    infoPlist: {
      NSCameraUsageDescription: 'Scan the rotating classroom QR code to record attendance.',
      NSLocationWhenInUseUsageDescription: 'Confirm that you are inside the assigned lecture hall during check-in.',
    },
  },
  android: {
    ...config.android,
    package: 'com.piyush.attendlycampus',
    googleServicesFile: './google-services.json',
    permissions: ['CAMERA', 'ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION'],
  },
  plugins: [
    ...(config.plugins || []),
    '@react-native-firebase/app',
    '@react-native-firebase/app-check',
    ['expo-camera', { cameraPermission: 'Scan the rotating classroom QR code to record attendance.' }],
    ['expo-location', { locationWhenInUsePermission: 'Confirm that you are inside the assigned lecture hall during check-in.' }],
    ['expo-secure-store', { configureAndroidBackup: true }],
  ],
  extra: {
    ...config.extra,
    apiUrl: process.env.EXPO_PUBLIC_API_URL || 'https://attendance-app-backend-l075.onrender.com',
  },
});
