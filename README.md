# Sova Coffee

[Open the live site](https://djordje3002.github.io/SovaCoffee/)

Sova is a fictional specialty coffee roaster in Belgrade. The interactive film follows a pair of coffee beans from the first grind to a ceramic cup.

## Explore

- Scroll forward or back, use the arrow keys, or select Bean, Grind, Brew, Pour or Taste.
- Play film runs a 22-second sequence. Scrolling returns control to you.
- [Shop three origins](https://djordje3002.github.io/SovaCoffee/#shop), select a grind and try the bag. It saves to local storage when available. Checkout is a simulation. No orders, payments or personal data are sent.
- [Visit the growing regions](https://djordje3002.github.io/SovaCoffee/#origins). Swipe or use the arrows to travel between Guji, Huila and Nyeri. Each view opens its corresponding coffee.
- [Compare roasts](https://djordje3002.github.io/SovaCoffee/#roast). Scroll through the dial or select a roast to see how body and brightness change.
- [Set a recipe](https://djordje3002.github.io/SovaCoffee/#guide) for pour-over, French press or espresso. The calculator uses water weight for filter methods and beverage yield for espresso.
- [Brew along](https://djordje3002.github.io/SovaCoffee/#timer). The countdown follows your recipe with cues for each step. Pause or reset it at any time. Changing the dose or method prepares a fresh timer.
- [Inside the roastery](https://djordje3002.github.io/SovaCoffee/#story) closes the story with a view of the cooling tray.

The landscapes and roastery are generated illustrations of the fictional brand. They do not document specific farms or a physical shop.

## Run locally

Serve this folder with a static server, for example `python3 -m http.server 8000`, then open [localhost](http://localhost:8000). No build, keys or packages are required. GitHub Pages serves the root of main.

## Implementation

The canvas renderer in brew.js combines original generated product imagery with procedural particles, a changing liquid surface, steam and a curved stream. app.js coordinates the shared scroll and playback timeline, respects reduced motion and controls the recipe guide. shop.js handles the product drawer and bag.

Manrope is bundled with its [font license](assets/MANROPE-LICENSE.txt).
