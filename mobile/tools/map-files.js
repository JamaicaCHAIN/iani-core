// Puts map/ inside the Android app, where the map library can read it by name.

const { cpSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { withAppBuildGradle, withDangerousMod } = require('expo/config-plugins');

// The library jumps around inside these files, which it can't do if they are compressed.
const PLAIN = `
android {
    androidResources {
        noCompress += ['pmtiles']
    }
}
`;

module.exports = (config) =>
  withAppBuildGradle(
    withDangerousMod(config, [
      'android',
      (mod) => {
        const { projectRoot, platformProjectRoot } = mod.modRequest;
        const place = join(platformProjectRoot, 'app/src/main/assets/map');
        rmSync(place, { recursive: true, force: true });
        cpSync(join(projectRoot, 'map'), place, { recursive: true });
        return mod;
      },
    ]),
    (mod) => {
      if (!mod.modResults.contents.includes(PLAIN)) mod.modResults.contents += PLAIN;
      return mod;
    },
  );
