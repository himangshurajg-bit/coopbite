import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.coopbite.app',
  appName: 'Delivo 91',
  webDir: 'dist',
  backgroundColor: '#fffdf9',
  android: {
    allowMixedContent: false,
    captureInput: true,
  },
}

export default config
