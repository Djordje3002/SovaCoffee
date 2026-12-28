# Sova Coffee

[Open the live site](https://djordje3002.github.io/SovaCoffee/)

Sova is a fictional specialty coffee roaster in Belgrade. The interactive film follows a pair of coffee beans from the first grind to a ceramic cup.

## Explore

- Scroll forward or back, use the arrow keys, or select Bean, Grind, Brew, Pour or Taste.
- Play film runs a 22-second sequence. Scrolling returns control to you.
- [Shop three origins](https://djordje3002.github.io/SovaCoffee/#shop), select a grind and try the bag. It saves to local storage when available. Checkout is a simulation. No orders, payments or personal data are sent.
- [Set a recipe](https://djordje3002.github.io/SovaCoffee/#guide) for pour-over, French press or espresso. The calculator uses water weight for filter methods and beverage yield for espresso.

## Run locally

Serve this folder with a static server, for example `python3 -m http.server 8000`, then open [localhost](http://localhost:8000). No build, keys or packages are required. GitHub Pages serves the root of main.

## Implementation

The canvas renderer in brew.js combines original generated product imagery with procedural particles, a changing liquid surface, steam and a curved stream. app.js coordinates the shared scroll and playback timeline, respects reduced motion and controls the recipe guide. shop.js handles the product drawer and bag.

Manrope is bundled with its [font license](assets/MANROPE-LICENSE.txt).
