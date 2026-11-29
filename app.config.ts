import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * No real names, ids or URLs live here: every per-project value comes from the environment.
 * On EAS the build profile's `environment` supplies the variables. Locally they come from
 * `.env` (development) or, for `eas build --profile X`, from `.env.X`, which wins over `.env`.
 * EAS CLI evaluates this file with `EXPO_NO_DOTENV`, so the files are read here as well;
 * values already in the environment (EAS, CI) are kept. On EAS servers the files don't exist.
 */
const readEnvFile = (path: string, override: boolean) => {
  if (!existsSync(path)) return;
  for (const [key, value] of Object.entries(parseEnv(readFileSync(path, 'utf8')))) {
    if (override || process.env[key] === undefined) process.env[key] = value;
  }
};
if (process.env.APP_VARIANT) readEnvFile(`.env.${process.env.APP_VARIANT}`, true);
readEnvFile('.env', false);

const requireEnv = (value: string | undefined, name: string) => {
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env, or pull it with ` +
        '`npx eas-cli@latest env:pull --environment development`.',
    );
  }
  return value;
};

const APP_NAME = requireEnv(process.env.APP_NAME, 'APP_NAME');
const APP_SLUG = requireEnv(process.env.APP_SLUG, 'APP_SLUG');
const APP_SCHEME = requireEnv(process.env.APP_SCHEME, 'APP_SCHEME');
const IOS_BUNDLE_IDENTIFIER = requireEnv(
  process.env.IOS_BUNDLE_IDENTIFIER,
  'IOS_BUNDLE_IDENTIFIER',
);
const ANDROID_PACKAGE = requireEnv(process.env.ANDROID_PACKAGE, 'ANDROID_PACKAGE');
// Optional: without them the config has no owner, EAS project or update URL.
const EXPO_OWNER = process.env.EXPO_OWNER;
const EAS_PROJECT_ID = process.env.EAS_PROJECT_ID;
const APPLE_TEAM_ID = process.env.APPLE_TEAM_ID;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: APP_SLUG,
  ...(EXPO_OWNER ? { owner: EXPO_OWNER } : {}),
  scheme: APP_SCHEME,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: IOS_BUNDLE_IDENTIFIER,
    ...(APPLE_TEAM_ID ? { appleTeamId: APPLE_TEAM_ID } : {}),
    supportsTablet: false,
    infoPlist: {
      // Only standard HTTPS/TLS from the OS: answers App Store Connect's export-compliance
      // question once, so TestFlight builds don't wait for it. Change it if the app adds its
      // own encryption.
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: ANDROID_PACKAGE,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-localization',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 200,
        backgroundColor: '#F5F3EE',
        dark: { backgroundColor: '#0E1013' },
      },
    ],
    // Required by the iOS 27 SDK: without the UIScene life cycle the app fails to launch
    // (.knowledge/solutions/ios27-sdk-uiscene-launch-crash.md). Expo SDK 58+ is expected to
    // ship it by default — remove it then.
    ['expo-build-properties', { ios: { enableSceneSupport: true } }],
    // Fonts ship inside the binary, so the splash does not wait for them to load. Web still
    // loads them at runtime (app/_layout.tsx). The icon font comes from its own package plugin
    // below: listing it here too fails the iOS build ("Multiple commands produce
    // MaterialDesignIcons.ttf").
    [
      'expo-font',
      {
        fonts: [
          './node_modules/@expo-google-fonts/atkinson-hyperlegible-next/400Regular/AtkinsonHyperlegibleNext_400Regular.ttf',
          './node_modules/@expo-google-fonts/atkinson-hyperlegible-next/600SemiBold/AtkinsonHyperlegibleNext_600SemiBold.ttf',
          './node_modules/@expo-google-fonts/atkinson-hyperlegible-next/700Bold/AtkinsonHyperlegibleNext_700Bold.ttf',
          './node_modules/@expo-google-fonts/atkinson-hyperlegible-next/800ExtraBold/AtkinsonHyperlegibleNext_800ExtraBold.ttf',
        ],
      },
    ],
    '@react-native-vector-icons/material-design-icons',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  // fingerprint, not appVersion: build numbers come from EAS (appVersionSource: remote), so a
  // native change without a version bump would let a JS update land on a binary that can't
  // run it. The fingerprint changes with every native change.
  runtimeVersion: { policy: 'fingerprint' },
  // Without a project id there is no URL and updates stay off. Start from the bundle already
  // on the device and never wait for the network; a downloaded update runs on the next cold
  // start or after the update banner's Restart.
  ...(EAS_PROJECT_ID
    ? {
        updates: {
          url: `https://u.expo.dev/${EAS_PROJECT_ID}`,
          checkAutomatically: 'ON_LOAD' as const,
          fallbackToCacheTimeout: 0,
        },
      }
    : {}),
  extra: {
    appVariant: process.env.APP_VARIANT ?? 'development',
    ...(EAS_PROJECT_ID ? { eas: { projectId: EAS_PROJECT_ID } } : {}),
  },
});
