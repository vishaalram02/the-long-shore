# The Long Shore

An interactive history of Earth in ten minutes. Follow a shoreline from cooling lava to the lights of New York Harbor, then explore 18 chapters with a rotating globe and illustrated field notes.

![The Long Shore, sunrise over an Earth that changes from lava to ocean](assets/the-long-shore.jpg)

## Run locally

With Node.js installed, run `node make.mjs` and open the resulting `index.html` in a browser. The file includes the JavaScript animation, fonts, globe data and synthesized sound. It works offline. The articles link to further reading.

## Deploy

Import this repository into Vercel at its root. [vercel.json](vercel.json) runs `node make.mjs --site` and publishes `dist/`. The build uses no package dependencies. It uses the [production domain supplied by Vercel](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url) for the sharing image. Set `SITE_URL` to override it on another static host.

## Explore

Select **Begin** to start with sound. Press **M** or use the speaker in Film options to mute or unmute. Select the globe to explore the current era. Drag to turn it, or open the illustrated article below. Close the globe to return or select Play to continue from the displayed moment.

During the film, select a chapter image to play it or its globe to read. At the end, the whole chapter card opens the globe. Close it to return to the list.

| Control | Action |
| --- | --- |
| Click the landscape or press Space | Play or pause |
| Left and right arrows | Move between chapters or articles |
| C and G | Open the chapter list or globe |
| M and F | Toggle sound or full screen |
| Comma and period | Step one frame backward or forward |
| Escape | Close a panel |

Use a time in seconds in the URL fragment to open a particular moment, for example `#t=480`. If the browser blocks sound on a direct link, press **M** or tap the speaker to enable it. With reduced motion enabled, direct links open paused and the article illustrations stay still.

## About the film

The camera moves through a composite landscape. It brings together evidence from different places before settling on the East River. The clock slows as the story approaches the present. Dates, distances, animal sizes and the earliest geography are illustrative.

- [Scenes](storyboard/scenes.js) and the [geological clock](storyboard/art/chronology.js) set the pace. [Field notes](storyboard/stories.js) include sources for each chapter.
- [The renderer](storyboard/art/film.js) draws the landscape. The bird flight code builds on the puffins at [vishy.lol](https://vishy.lol/).
- [Map sources and adaptations](storyboard/maps/README.md) include the Merdith et al. plate model and Natural Earth. [Font licenses](storyboard/type/) cover Newsreader and Geist Mono.
