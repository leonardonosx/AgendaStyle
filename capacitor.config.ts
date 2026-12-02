import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 've.agendastyle.app',
  appName: 'AgendaStyle VE',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#0c0b0e',
  },
};

export default config;
