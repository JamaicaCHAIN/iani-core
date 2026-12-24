# JamWallet logo

The J bird is the doctor bird, Jamaica's national bird. Its bill, body and two long tail streamers make a J. The wing and tail repeat in fading steps, like a wingbeat too fast to see.

| File | Use |
|---|---|
| `icon.svg` | App icon on gold. The main version |
| `icon-green.svg` | App icon on dark green |
| `mark-on-dark.svg`, `mark-on-light.svg` | The bird alone, for dark or light screens |
| `mark-white.svg` | One color, no background |
| `opening.gif` | How the bird moves when the app opens |
| `app/` | PNG files for the phone app |

Colors: gold `#f7b90f`, dark green `#0b3d26`, green `#17a35d`, red `#e5432d`, ink `#10231a`, opening screen `#06120c`.

## Phone app settings

Copy `app/` into the Expo project's `assets/`, then in `app.json`:

```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "ios": {
      "icon": {
        "light": "./assets/icon.png",
        "dark": "./assets/ios-dark.png",
        "tinted": "./assets/ios-tinted.png"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-foreground.png",
        "monochromeImage": "./assets/adaptive-monochrome.png",
        "backgroundColor": "#f7b90f"
      }
    },
    "web": { "favicon": "./assets/favicon.png" },
    "plugins": [
      [
        "expo-splash-screen",
        { "image": "./assets/splash.png", "imageWidth": 200, "backgroundColor": "#06120c" }
      ]
    ]
  }
}
```

The PNG files are drawn from the SVG files. If the logo changes, change both, and the copies in `wallet/public/` and `mobile/assets/`. The moving bird in `mobile/src/ui/bird.tsx` has the same drawing.
