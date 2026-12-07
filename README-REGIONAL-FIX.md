# Regional photo and airplane update — test mode

- Adds a Mekong Delta / Cần Thơ / Cái Răng floating market postcard at Q10, replacing the generic southern iced-coffee card.
- Adds Cần Thơ as the seventh geographic scene at approximate WGS84 coordinate **105.7469°E, 10.0452°N**; uses the existing Natural Earth country GeoJSON and the exact same equirectangular projection as all other points.
- Replaces the triangular/cursor-like map marker with an SVG airplane silhouette. It is placed at each geographic stop in turn. The route and all markers share one map projection. It is a stepped flight animation (seven stops over about ten seconds), not continuous interpolated flight.
- Adds conservative title-based filters to Wikimedia Commons search results. The original version showed unrelated photographs (e.g., a ferry for a city traffic scene). Now photos whose filenames lack an expected location/subject term are skipped. This **reduces but does not eliminate** mismatches; filename matches alone cannot authenticate a photograph.
- If no image passes the filter, the postcard displays its gradient placeholder, and the discovery scene explicitly says no verified image is available. It does not fabricate or silently substitute a photo.
- Images from Wikimedia Commons still need human checking, complete attribution, and license verification before public release.
- The source of the map remains Natural Earth via datasets/geo-countries; small islands/disputed regions require separate GIS review.
- INFO, Q1–Q11, nine languages and no-submit/no-save test mode remain unchanged. The repository's existing data and Supabase configuration are untouched.
