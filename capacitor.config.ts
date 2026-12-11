import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'tr.bilge.bilsem',
  appName: 'Bilge BİLSEM',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
