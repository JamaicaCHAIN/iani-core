import QuickCrypto from 'react-native-quick-crypto';

// Random numbers come from the phone's own secure source. Without one the app
// must not run, so nothing here falls back to a weaker source.
if (!globalThis.crypto?.getRandomValues) {
  Object.defineProperty(globalThis, 'crypto', { value: QuickCrypto, configurable: true });
}

if (!('timeout' in AbortSignal)) {
  Object.defineProperty(AbortSignal, 'timeout', {
    value: (ms: number) => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), ms);
      return controller.signal;
    },
  });
}
