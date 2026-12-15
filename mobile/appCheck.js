import { getApp } from '@react-native-firebase/app';
import {
  getLimitedUseToken,
  initializeAppCheck,
  ReactNativeFirebaseAppCheckProvider,
} from '@react-native-firebase/app-check';

let appCheckInstance;

export function initializeAttendanceAppCheck() {
  if (appCheckInstance) return appCheckInstance;

  const provider = new ReactNativeFirebaseAppCheckProvider();
  provider.configure({
    android: { provider: __DEV__ ? 'debug' : 'playIntegrity' },
    apple: { provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback' },
  });

  appCheckInstance = initializeAppCheck(getApp(), {
    provider,
    isTokenAutoRefreshEnabled: true,
  });
  return appCheckInstance;
}

export async function getAttendanceAppCheckToken() {
  const instance = initializeAttendanceAppCheck();
  const result = await getLimitedUseToken(instance);
  return result.token;
}
