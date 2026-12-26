# German districts and states

- `de-districts.geo.json`: the 400 German districts (Kreise): independent cities such as
  Berlin or Leipzig, and rural districts such as Landkreis Leipzig. One property,
  `district_code`: the official 5-digit code (AGS).
- `de-states.geo.json`: the 16 states, merged from the districts. One property, `state`: the
  first two digits of the district code. Drawn as borders over the districts.

The Stats → User Preferences → Location map shades the districts by user count. Both files
are loaded lazily, only when that tab opens. The counts come from the backend, which groups
users' postcodes into the same districts with the tables in
`back/management/analytics/user_profile/data/` (see the README there).

## Source and licence

- Shapes: postcode areas from release `2026.02` of
  [yetzt/postleitzahlen](https://github.com/yetzt/postleitzahlen/releases), extracted from
  OpenStreetMap on 2026-02-20. © OpenStreetMap contributors,
  [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Postcode → district: [GeoNames](https://www.geonames.org/) postal codes for Germany,
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The map shows both credits. The shapes are approximate: a postcode area that crosses a
district border is drawn wholly in one district.

## Regenerating

After rebuilding the backend tables (`build_district_data.py`), merge the postcode areas by
district and simplify (1.1 MB, 0.26 MB gzipped), then merge the districts into states:

```bash
npx mapshaper@0.6 plz.geojson -filter-fields postcode \
  -join de_postcode_districts.csv keys=postcode,postcode string-fields=postcode,district_code \
  -filter 'district_code != null' -dissolve2 district_code -simplify 3% keep-shapes -clean \
  -o format=geojson precision=0.001 de-districts.geo.json
npx mapshaper@0.6 de-districts.geo.json -each 'state=district_code.slice(0,2)' -dissolve2 state \
  -o format=geojson precision=0.001 de-states.geo.json
```
