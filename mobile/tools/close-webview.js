// Runs after npm install. The in-app browser would hand any website the camera
// without asking, because LIGNUM itself has it for scanning codes. This makes it
// refuse the camera, the microphone and everything else a page can request.

const { readFileSync, writeFileSync } = require('node:fs');

const file = require.resolve(
  'react-native-webview/android/src/main/java/com/reactnativecommunity/webview/RNCWebChromeClient.java',
);
const start = 'public void onPermissionRequest(final PermissionRequest request) {\n';
const refuse = '        if (true) { request.deny(); return; } // LIGNUM\n';

const code = readFileSync(file, 'utf8');
if (!code.includes(start)) throw new Error('react-native-webview has changed. Fix tools/close-webview.js.');
if (!code.includes(start + refuse)) writeFileSync(file, code.replace(start, start + refuse));
