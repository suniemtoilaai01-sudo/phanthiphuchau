# Vietnam Through Your Eyes — Journey Redesign (TEST MODE)

This branch preserves the original `README.md`, Q1–Q11, Q2 conditional follow-up, Q6 six statements, and existing Supabase infrastructure files. It does not delete or alter stored data.

## Changes
- Nine languages: `ko`, `en`, `vi`, `zh-CN`, `mn`, `hi`, `ne`, `my`, `km`. Korean remains default.
- Curved 11-stop **progress indicator**, paper-plane marker, departure/destination labels, responsive cards.
- Each question has a region/food/culture postcard. Licensed Commons photos are queried dynamically; if none are available or the network fails, a neutral placeholder remains. Photo sources are linked beside the image.
- In-memory answers persist while navigating back or changing languages. No localStorage or cookies.
- **Test mode:** the `js/app.js` module does not import or call Supabase. The final button starts a 10-second geographic discovery without submitting or saving anything.
- Skip and Replay, reduced-motion styling, keyboard focus outlines.
- 10-second journey finishes at a fixed thank-you message.

## Geography: exact source and transformation
- **Natural Earth Admin-0 countries (1:10m)** via the [datasets/geo-countries project](https://github.com/datasets/geo-countries), file `data/countries.geojson`, served by jsDelivr.
- Data are GeoJSON in **WGS84 geographic longitude/latitude (EPSG:4326)**. The browser selects the feature with ISO3 code `VNM` (or name Vietnam).
- Geometry is rendered as its actual Polygon/MultiPolygon rings, preserving holes and ring order with SVG `fill-rule=evenodd`. No hand-drawn S-shaped territory.
- Projection is a local **equirectangular** projection centred on 16°N. For each `[longitude, latitude]` pair:
  `x = 30 + (longitude - 100) × cos(16°) × 34`
  `y = 25 + (24.5 - latitude) × 34`
  The same projection applies to country polygon vertices, the route and all six city markers. SVG `viewBox="0 0 420 650"` and `preserveAspectRatio="xMidYMid meet"` retain the projected aspect ratio.
- Approximate city-centre coordinates (longitude, latitude; WGS84):
  - Hanoi: 105.8342, 21.0278
  - Ha Long: 107.0448, 20.9517
  - Hue: 107.5909, 16.4637
  - Da Nang: 108.2022, 16.0544
  - Hoi An: 108.3268, 15.8801
  - Ho Chi Minh City: 106.7009, 10.8231
- To verify positions, compare the named-city coordinate pairs with a reputable GIS/geocoder source and overlay the markers on the same WGS84 projection. **These coordinates have not yet been independently audited in this deployment.**
- Source/license: Natural Earth public domain, converted GeoJSON distributed by datasets/geo-countries under ODC-PDDL-1.0; see [source repository](https://github.com/datasets/geo-countries) and [Natural Earth](https://www.naturalearthdata.com/).
- **Limitations:** Natural Earth boundaries follow cartographic de facto conventions and are not legal border determinations. Small offshore islands and disputed archipelagos may be absent or represented separately in the selected feature. This app does not fabricate or independently assert their boundaries. Do not use it as a territorial/legal reference. Map is dependent on a remote GeoJSON download; if unavailable, the UI reports failure rather than drawing an invented outline.

## Photos and accessibility
- Image search: Wikimedia Commons API with image metadata and CC0 / public-domain / CC BY / CC BY-SA filtering, with linked source/short license labels.
- Availability, correct subject, and author-specific attribution requirements must be checked manually before public launch. For CC BY and CC BY-SA, provide full author, license URL and attribution as required; the dynamic short credit is not sufficient for final publication.
- The final story uses six place-based scenes with image search terms. Photos can fail to load in restricted browsers. No image is embedded in the repository.
- Responsive phone layout, focus indicators and `prefers-reduced-motion` CSS are present. Full screen-reader and keyboard testing is still required.

## Before public release
1. Validate 9 translations with native speakers and test all Q1–Q11 branches.
2. Verify map geometry, disputed-island treatment, city coordinates and source stability.
3. Replace dynamic Commons images with a vetted set of licensed images and complete attributions.
4. Test the 10-second timing and accessibility on devices.
5. Decide when to re-enable secure Supabase submission. **Do not connect production response storage while test mode is required.**
