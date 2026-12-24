// Makes the bird fly while Android is still loading the app. Android can play
// one kind of animation then, an animated vector, so this writes one from the
// drawing in src/ui/bird-shape.js. Before Android 12 the bird stays still.

const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { AndroidConfig, withAndroidStyles, withDangerousMod } = require('expo/config-plugins');
const bird = require('../src/ui/bird-shape');

/** Android's canvas for this picture. */
const CANVAS = 288;
const NAME = 'bird_flying';

const path = (d, fill, name = '') =>
  `<path ${name && `android:name="${name}" `}android:pathData="${d}" android:fillColor="${fill}"/>`;
const circle = ([x, y, r, fill]) =>
  path(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, fill);
const target = (name, animators) =>
  `<target android:name="${name}"><aapt:attr name="android:animation"><set>${animators}</set></aapt:attr></target>`;

/** Repeats `value(0 to 1)` for as long as Android is loading. */
function loop(property, duration, value) {
  const frames = Array.from({ length: 25 }, (_, i) => {
    const at = i / 24;
    return `<keyframe android:fraction="${at.toFixed(4)}" android:value="${value(at).toFixed(3)}" android:interpolator="@android:anim/linear_interpolator"/>`;
  });
  return `<objectAnimator android:duration="${duration}" android:repeatCount="infinite" android:interpolator="@android:anim/linear_interpolator"><propertyValuesHolder android:propertyName="${property}" android:valueType="floatType">${frames.join('')}</propertyValuesHolder></objectAnimator>`;
}

function drawing() {
  const { PLACE, SIZE, JOINT, SWING, BEAT } = bird;
  const unit = (SIZE / 1024) * PLACE.scale;
  // The middle of the drawing, which stays in the middle of the screen.
  const x = (512 - PLACE.x) / PLACE.scale;
  const y = (512 - PLACE.y) / PLACE.scale;
  const [left, top] = [CANVAS / 2 - x, CANVAS / 2 - y];
  const animations = [
    target('bird', loop('translateY', SWING, (t) => top + unit * bird.lift(t)) + loop('rotation', SWING, bird.tip)),
  ];
  const wings = bird.WINGS.map(([d, fill], i) => {
    animations.push(target(`wing${i}`, loop('rotation', BEAT, (t) => bird.wingTurn(t, i))));
    return `<group android:name="wing${i}" android:translateX="${JOINT[0]}" android:translateY="${JOINT[1]}" android:rotation="${bird.wingTurn(0, i)}">${path(d, fill)}</group>`;
  });
  const tail = bird.TAIL.map(([, fill], i) => {
    const shape = bird.FEATHERS[i];
    const [curled, uncurled] = [bird.outline(shape, 1, 0), bird.outline(shape, -1, 0)];
    animations.push(
      target(`feather${i}`, loop('rotation', SWING, (t) => bird.tailTurn(t, i))),
      // Easing in and out both ways is the same cosine the app uses.
      target(
        `curl${i}`,
        `<objectAnimator android:propertyName="pathData" android:valueType="pathType" android:valueFrom="${curled}" android:valueTo="${uncurled}" android:duration="${SWING / 2}" android:startOffset="${bird.LAG[i] * SWING}" android:repeatCount="infinite" android:repeatMode="reverse" android:interpolator="@android:anim/accelerate_decelerate_interpolator"/>`,
      ),
    );
    return `<group android:name="feather${i}" android:pivotX="${shape.root[0]}" android:pivotY="${shape.root[1]}">${path(curled, fill, `curl${i}`)}</group>`;
  });
  const parts = [
    ...wings,
    ...tail,
    ...bird.BODY.map(([d, fill]) => path(d, fill)),
    ...bird.EYE.map(circle),
  ];
  return `<?xml version="1.0" encoding="utf-8"?>
<animated-vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt">
<aapt:attr name="android:drawable">
<vector android:width="${CANVAS}dp" android:height="${CANVAS}dp" android:viewportWidth="${CANVAS}" android:viewportHeight="${CANVAS}">
<group android:name="bird" android:translateX="${left}" android:translateY="${top}" android:scaleX="${unit}" android:scaleY="${unit}" android:pivotX="${x}" android:pivotY="${y}">
${parts.join('\n')}
</group>
</vector>
</aapt:attr>
${animations.join('\n')}
</animated-vector>
`;
}

module.exports = function withFlyingBird(config) {
  config = withDangerousMod(config, [
    'android',
    (c) => {
      const folder = join(c.modRequest.platformProjectRoot, 'app/src/main/res/drawable');
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, `${NAME}.xml`), drawing());
      return c;
    },
  ]);
  return withAndroidStyles(config, (c) => {
    const parent = { name: 'Theme.App.SplashScreen', parent: 'Theme.SplashScreen' };
    for (const [name, value] of [
      ['windowSplashScreenAnimatedIcon', `@drawable/${NAME}`],
      ['windowSplashScreenAnimationDuration', '1000'],
    ]) {
      c.modResults = AndroidConfig.Styles.assignStylesValue(c.modResults, { add: true, parent, name, value });
    }
    return c;
  });
};
