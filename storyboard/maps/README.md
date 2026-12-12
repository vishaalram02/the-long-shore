# The turning Earth

`plates.bin` contains simplified vectors and rotation samples, read by `art/plates.js`. The model guides the motion of continental crust during the most recent billion years. It illustrates broad changes in position and does not reconstruct exact ancient shorelines, elevations or climates. In particular, ancient longitudes are uncertain. Older land, volcanic terrain, weather, sediment, vegetation, ice and lights are artistic interpretations.

## Data and attribution

- Andrew S. Merdith, Simon E. Williams, Alan S. Collins, Michael G. Tetley, Jacob A. Mulder, Morgan L. Blades, Alexander Young, Sheree E. Armistead, John Cannon, Sabin Zahirovic and R. Dietmar Müller. [Extending full-plate tectonic models into deep time. Linking the Neoproterozoic and the Phanerozoic](https://doi.org/10.1016/j.earscirev.2020.103477), Earth-Science Reviews 214 (2021). [Model v1.2.4 on Zenodo](https://doi.org/10.5281/zenodo.13635864), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This adaptation samples absolute rotations at 10 Myr intervals, filters and simplifies outlines, omits small regions and quantizes positions and rotations. The adapted model data retain that license.
- Made with [Natural Earth](https://www.naturalearthdata.com/downloads/110m-physical-vectors/). Modern land and lakes at 1:110m are simplified from [public domain](https://www.naturalearthdata.com/about/terms-of-use/) data.

## Optional regeneration

The portable film already contains the compiled data. To rebuild the data, download [the model archive](https://zenodo.org/api/records/13635864/files/Merdith_etal_2021_ESR_v1.2.4.zip/content) as `merdith.zip` and the [land](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson) and [lakes](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_lakes.geojson) GeoJSON as `land.json` and `lakes.json`. From the project root run

```sh
python3 tools/plates.py merdith.zip land.json lakes.json
node make.mjs
```
