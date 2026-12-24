# Living Worlds

Ten small pixel art worlds that run by themselves in your browser. Planes land, tides turn, shifts change and the weather moves on, whether you touch anything or not.

**[living-worlds.shreerajnarwade.com](https://living-worlds.shreerajnarwade.com)**

![An oil rig on a floating square of sea. Dawn on the left turns into day, dusk and night on the right.](media/github.jpg)

## The worlds

| | |
|---|---|
| [![Crosswind](media/crosswind.jpg)](https://living-worlds.shreerajnarwade.com/crosswind/) **Crosswind**, an airfield | [![Slack Water](media/slack-water.jpg)](https://living-worlds.shreerajnarwade.com/slack-water/) **Slack Water**, a harbour with a real tide |
| [![First Light](media/first-light.jpg)](https://living-worlds.shreerajnarwade.com/first-light/) **First Light**, a mountain observatory | [![Flare Stack](media/flare-stack.jpg)](https://living-worlds.shreerajnarwade.com/flare-stack/) **Flare Stack**, an oil rig |
| [![Up Ship](media/up-ship.jpg)](https://living-worlds.shreerajnarwade.com/up-ship/) **Up Ship**, a port for airships | [![Wyvern Post](media/wyvern-post.jpg)](https://living-worlds.shreerajnarwade.com/wyvern-post/) **Wyvern Post**, mail by wyvern |
| [![T Minus](media/t-minus.jpg)](https://living-worlds.shreerajnarwade.com/t-minus/) **T Minus**, a launch site | [![Mind the Rift](media/mind-the-rift.jpg)](https://living-worlds.shreerajnarwade.com/mind-the-rift/) **Mind the Rift**, trains to other worlds |
| [![Box Box](media/box-box.jpg)](https://living-worlds.shreerajnarwade.com/box-box/) **Box Box**, a race circuit | [![Hot Metal](media/hot-metal.jpg)](https://living-worlds.shreerajnarwade.com/hot-metal/) **Hot Metal**, a steelworks |

And **Flat White**, a cafe in a coffee cup. If you like the worlds, you can [buy me a coffee](https://buymeacoffee.com/madebyshreeraj) there.

## Things to try

- Change the hour, the weather and the season. Every one of them looks different.
- Click a plane, a boat, a person or a car and follow it.
- Switch the camera: ride in the race car, go under the water at Flare Stack, ride up to the space station in T Minus.
- Turn on the sound. Every world has its own.
- Close the tab. Your world is where you left it when you come back.

| Key | |
|---|---|
| Drag, right-drag, scroll | Turn, move, zoom |
| Space | Pause |
| C | Next camera |
| F | Cinema |
| M | Sound |
| 0 | Back to the start view |

It works best on a computer. Phones run it too, with a simpler layout.

## Run it yourself

No build and nothing to install. You need Node for the small local server.

```
node tools/serve.mjs
```

Then open http://localhost:4321.

`shared` holds everything the worlds have in common. Each world has its own folder. The pages are written by `python tools/pages.py`.

## Credits

Made by [Shreeraj Narwade](https://shreerajnarwade.com).

- [three.js](https://threejs.org) r160, MIT licence.
- [Onest](https://github.com/simpals/onest), SIL Open Font License.
- Every radio voice is synthetic. The [credits page](https://living-worlds.shreerajnarwade.com/credits/) names each one, with its licence.
