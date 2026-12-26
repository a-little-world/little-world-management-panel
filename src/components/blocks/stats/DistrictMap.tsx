import { Text, TextTypes } from '@a-little-world/little-world-design-system';
import type { GeoJSONSourceSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import React from 'react';
import Map, {
  AttributionControl,
  Layer,
  type MapLayerMouseEvent,
  NavigationControl,
  Popup,
  Source,
  type StyleSpecification,
} from 'react-map-gl/maplibre';
import styled from 'styled-components';

import type { DistrictCount } from '../../../api/locationStatistics';
import {
  GRAY_40,
  MAP_BACKGROUND,
  MAP_BAND_COLORS,
  MAP_EMPTY_AREA,
} from '../../../constants';
import LoadingSpinner from '../../atoms/LoadingSpinner';
import { formatCount, type UserTypeFilter } from './ProfileStatsControls';

/**
 * Choropleth of users per German district (independent cities and rural districts), with
 * state borders on top. Loaded lazily (MapLibre and the shapes), only when the Location
 * tab opens.
 *
 * There is no background map: no tiles are requested, so no user data or IP addresses go
 * to a tile provider. The districts cover Germany, so they draw the country themselves.
 */

type GeoData = GeoJSONSourceSpecification['data'];

const FILL_LAYER = 'district-fill';
const GERMANY_BOUNDS: [[number, number], [number, number]] = [
  [5.87, 47.27],
  [15.04, 55.06],
];

// Nothing but a white background: no sources, no tiles, no fonts.
const BLANK_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': MAP_BACKGROUND },
    },
  ],
};

/**
 * Fixed bands, so Berlin does not wash out the rest (a linear scale would) and a band means
 * the same thing whatever the date range.
 */
const BANDS = [
  { label: '1–4', min: 1, max: 4 },
  { label: '5–19', min: 5, max: 19 },
  { label: '20–49', min: 20, max: 49 },
  { label: '50–199', min: 50, max: 199 },
  { label: '200+', min: 200, max: Infinity },
];

const bandIndex = (count: number): number | null => {
  const index = BANDS.findIndex(band => count >= band.min && count <= band.max);
  return index === -1 ? null : index;
};

const MapFrame = styled.div`
  border: 1px solid ${({ theme }) => theme.color.border.subtle};
  border-radius: ${({ theme }) => theme.radius.xsmall};
  height: 680px;
  overflow: hidden;
  position: relative;
`;

const Centered = styled.div`
  align-items: center;
  display: flex;
  height: 100%;
  justify-content: center;
`;

const Legend = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.small};
  list-style: none;
  margin: 0;
  padding: 0;
`;

const LegendItem = styled.li`
  align-items: center;
  display: flex;
  gap: ${({ theme }) => theme.spacing.xxxsmall};
`;

const Swatch = styled.span<{ $color: string }>`
  background: ${({ $color }) => $color};
  border: 1px solid ${({ theme }) => theme.color.border.subtle};
  border-radius: ${({ theme }) => theme.radius.xxxsmall};
  display: inline-block;
  height: 14px;
  width: 14px;
`;

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.small};
`;

const MutedText = styled(Text)`
  color: ${({ theme }) => theme.color.text.secondary};
`;

function DistrictMap({
  districts,
  userType,
}: {
  districts: DistrictCount[];
  userType: UserTypeFilter;
}) {
  const [shapes, setShapes] = React.useState<{
    districts: GeoData;
    states: GeoData;
  } | null>(null);
  const [shapesFailed, setShapesFailed] = React.useState(false);
  const [hover, setHover] = React.useState<{
    code: string;
    longitude: number;
    latitude: number;
  } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    Promise.all([
      import(
        /* webpackChunkName: "de-districts" */ '../../../assets/geo/de-districts.geo.json'
      ),
      import(
        /* webpackChunkName: "de-districts" */ '../../../assets/geo/de-states.geo.json'
      ),
    ])
      .then(([districtFile, stateFile]) => {
        if (cancelled) return;
        setShapes({
          districts: (districtFile.default ?? districtFile) as GeoData,
          states: (stateFile.default ?? stateFile) as GeoData,
        });
      })
      .catch(() => {
        if (!cancelled) setShapesFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const byCode = React.useMemo(
    () =>
      Object.fromEntries(districts.map(district => [district.code, district])),
    [districts],
  );

  // One `match` with a list of district codes per band.
  const fillColor = React.useMemo(() => {
    const members: string[][] = BANDS.map(() => []);
    districts.forEach(district => {
      const index = bandIndex(district[userType]);
      if (index !== null) members[index].push(district.code);
    });
    const arms = members.flatMap((codes, index) =>
      codes.length ? [codes, MAP_BAND_COLORS[index]] : [],
    );
    return arms.length
      ? ['match', ['get', 'district_code'], ...arms, MAP_EMPTY_AREA]
      : MAP_EMPTY_AREA;
  }, [districts, userType]);

  const onMouseMove = React.useCallback((event: MapLayerMouseEvent) => {
    const code = event.features?.[0]?.properties?.district_code as
      | string
      | undefined;
    setHover(
      code
        ? { code, longitude: event.lngLat.lng, latitude: event.lngLat.lat }
        : null,
    );
  }, []);

  const hovered = hover ? byCode[hover.code] : undefined;

  return (
    <Wrapper>
      <MapFrame>
        {!shapes && (
          <Centered>
            {shapesFailed ? (
              <Text type={TextTypes.Body6}>Failed to load the map shapes.</Text>
            ) : (
              <LoadingSpinner />
            )}
          </Centered>
        )}
        {shapes && (
          <Map
            initialViewState={{
              bounds: GERMANY_BOUNDS,
              fitBoundsOptions: { padding: 16 },
            }}
            mapStyle={BLANK_STYLE}
            interactiveLayerIds={[FILL_LAYER]}
            onMouseMove={onMouseMove}
            onMouseLeave={() => setHover(null)}
            dragRotate={false}
            touchPitch={false}
            attributionControl={false}
            cursor={hover ? 'pointer' : 'grab'}
          >
            <Source id="districts" type="geojson" data={shapes.districts}>
              <Layer
                id={FILL_LAYER}
                type="fill"
                paint={{
                  // The expression is built above; MapLibre validates it at runtime.
                  'fill-color': fillColor as never,
                  'fill-outline-color': MAP_BACKGROUND,
                }}
              />
              <Layer
                id="district-hover"
                type="line"
                filter={['==', ['get', 'district_code'], hover?.code ?? '']}
                paint={{ 'line-color': MAP_BAND_COLORS[4], 'line-width': 2.5 }}
              />
            </Source>
            <Source id="states" type="geojson" data={shapes.states}>
              <Layer
                id="state-borders"
                type="line"
                paint={{ 'line-color': GRAY_40, 'line-width': 1 }}
              />
            </Source>
            <NavigationControl position="top-right" showCompass={false} />
            <AttributionControl
              position="bottom-right"
              compact={false}
              customAttribution="Areas © OpenStreetMap contributors (ODbL) · Postcodes © GeoNames (CC BY 4.0)"
            />
            {hover && (
              <Popup
                longitude={hover.longitude}
                latitude={hover.latitude}
                closeButton={false}
                closeOnClick={false}
                offset={12}
                anchor="bottom"
              >
                <Text type={TextTypes.Body6} bold tag="div">
                  {hovered?.name ?? 'No users'}
                </Text>
                {hovered && (
                  <>
                    <MutedText type={TextTypes.Body7} tag="div">
                      {hovered.state}
                    </MutedText>
                    <Text type={TextTypes.Body7} tag="div">
                      {formatCount(hovered[userType])} users
                    </Text>
                    {userType === 'total' && (
                      <MutedText type={TextTypes.Body7} tag="div">
                        {formatCount(hovered.volunteers)} volunteers ·{' '}
                        {formatCount(hovered.learners)} learners
                      </MutedText>
                    )}
                  </>
                )}
              </Popup>
            )}
          </Map>
        )}
      </MapFrame>
      <Legend aria-label="Users per district">
        <LegendItem>
          <Swatch $color={MAP_EMPTY_AREA} />
          <Text type={TextTypes.Body7} tag="span">
            No users
          </Text>
        </LegendItem>
        {BANDS.map((band, index) => (
          <LegendItem key={band.label}>
            <Swatch $color={MAP_BAND_COLORS[index]} />
            <Text type={TextTypes.Body7} tag="span">
              {band.label}
            </Text>
          </LegendItem>
        ))}
      </Legend>
    </Wrapper>
  );
}

export default DistrictMap;
