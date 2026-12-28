# Sova Coffee

[Open the live site](https://djordje3002.github.io/SovaCoffee/)

Sova is a fictional specialty coffee roaster in Belgrade. The interactive film follows a pair of coffee beans from the first grind to a ceramic cup.

## Explore

- Drag the 3D bag to inspect its label, or tap to turn it. Use the left and right arrows to change origins. The final pour and tasting notes follow your choice.
- Scroll forward or back, use the arrow keys, or select Bean, Grind, Brew, Pour or Taste.
- Play film runs a 26-second sequence. Scrolling returns control to you.
- [Find your coffee](https://djordje3002.github.io/SovaCoffee/#tasting) by choosing your favourite fruit and finish. If the two point to different coffees, a third choice about texture decides the match.
- [Shop three origins](https://djordje3002.github.io/SovaCoffee/#shop), select a grind and try the bag. It saves to local storage when available. Checkout is a simulation. No orders, payments or personal data are sent.
- [Watch the coffee plant](https://djordje3002.github.io/SovaCoffee/#botany) flower and fruit. Use the magnifier to inspect the blossoms and cherries.
- [Visit the growing regions](https://djordje3002.github.io/SovaCoffee/#origins). Swipe or use the arrows to travel between Guji, Huila and Nyeri. Each view opens its corresponding coffee.
- [Compare roasts](https://djordje3002.github.io/SovaCoffee/#roast). Scroll through the dial or select a roast to see how body and brightness change.
- [Take a pour-over apart](https://djordje3002.github.io/SovaCoffee/#dripper). Scroll or select a stage to see the ceramic cone, filter and grounds assemble above the cup.
- [Set a recipe](https://djordje3002.github.io/SovaCoffee/#guide) for pour-over, French press or espresso. The calculator uses water weight for filter methods and beverage yield for espresso.
- [Brew along](https://djordje3002.github.io/SovaCoffee/#timer). The countdown follows your recipe with cues for each step. Pause or reset it at any time. Changing the dose or method prepares a fresh timer.
- [Make an iced drink](https://djordje3002.github.io/SovaCoffee/#iced). Open the espresso tonic, vanilla cloud or cherry cold brew for a one-serving recipe and coffee pairing.
- [Inside the roastery](https://djordje3002.github.io/SovaCoffee/#story) closes the story with a view of the cooling tray.

The landscapes, drink and ingredient photos, and roastery are generated illustrations of the fictional brand. They do not document specific farms or a physical shop.

## Run locally

Serve this folder with a static server, for example `python3 -m http.server 8000`, then open [localhost](http://localhost:8000). No build, keys or packages are required. GitHub Pages serves the root of main.

## Implementation

The interactive pack in pouch.js uses custom geometry and one material for the folded film and all three labels. The stage uses a locally bundled copy of [Three.js](THREE-LICENSE.txt). A still product photograph takes its place when WebGL 2 is unavailable.

The canvas renderer in brew.js combines original generated product imagery with procedural particles, a changing liquid surface, steam and a curved stream. app.js coordinates the shared scroll and playback timeline, respects reduced motion and controls the recipe guide. shop.js handles the product drawer and bag.

Manrope is bundled with its [font license](assets/MANROPE-LICENSE.txt).
