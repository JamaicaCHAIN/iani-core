// The chain and key code lives in ../wallet/src and is shared with the web page.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

const config = getDefaultConfig(__dirname);
const shared = path.resolve(__dirname, '../wallet/src');
const here = path.join(__dirname, 'package.json');

config.watchFolders = [...(config.watchFolders ?? []), shared];
config.resolver.resolveRequest = (context, name, platform) => {
  // Shared code uses this app's packages, not the web page's.
  const fromShared = context.originModulePath.startsWith(shared + path.sep);
  if (fromShared && !name.startsWith('.')) {
    // scrypt in plain JavaScript takes far too long on a phone.
    if (name === '@noble/hashes/scrypt.js' && platform !== 'web') {
      return { type: 'sourceFile', filePath: path.join(__dirname, 'src/device/scrypt.ts') };
    }
    return context.resolveRequest({ ...context, originModulePath: here }, name, platform);
  }
  return context.resolveRequest(context, name, platform);
};

module.exports = config;
