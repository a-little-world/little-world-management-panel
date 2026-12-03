import * as React from 'react';

import {
  fetchMatchJourney,
  fetchMatchJourneyDefinition,
  type MatchJourneyMatchType,
  type MatchJourneyRequest,
  type MatchJourneyResponse,
  type MatchJourneyVersion,
} from '../../../api/matchJourney';
import JourneyV5Buckets from './JourneyV5Buckets';

const MATCH_TYPE_OPTIONS: { value: MatchJourneyMatchType; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'random_call', label: 'Random Calls' },
];

const VERSION_LABEL: Record<MatchJourneyVersion, string> = {
  v5: 'Match Journey V5',
  v6: 'Match Journey V6',
};

/** Every match-journey version shares the cohort (dates + source) and drill-down links;
 * only the partition the server counts differs. */
function MatchJourneyBuckets({ version }: { version: MatchJourneyVersion }) {
  const fetchDefinition = React.useCallback(
    () => fetchMatchJourneyDefinition(version),
    [version],
  );
  const fetchStatistics = React.useCallback(
    (body: MatchJourneyRequest) => fetchMatchJourney(version, body),
    [version],
  );

  return (
    <JourneyV5Buckets<MatchJourneyRequest, MatchJourneyResponse>
      swrKeyPrefix={`match-journey-${version}`}
      errorLabel={VERSION_LABEL[version]}
      totalLabel="Total summed matches"
      listLinkPrefix="/matches/?list="
      initialRange={null}
      rangeLabel="Match created between"
      rangeTooltip="Matches created in this range. Leave empty, or choose All time, for every match. Buckets show current state, not state on those dates."
      filterId={`match-journey-${version}-source`}
      filterLabel="Source"
      filterPlaceholder="Source"
      filterOptions={MATCH_TYPE_OPTIONS}
      fetchDefinition={fetchDefinition}
      fetchStatistics={fetchStatistics}
      buildRequest={({ cohort, filterValue }) => ({
        ...(cohort ?? {}),
        ...(filterValue
          ? { match_type: filterValue as MatchJourneyMatchType }
          : {}),
      })}
      buildListLinkParams={({ cohort, filterValue }) => ({
        ...(cohort
          ? {
              created_between_after: cohort.start_date,
              created_between_before: cohort.end_date,
            }
          : {}),
        ...(filterValue ? { match_type: filterValue } : {}),
      })}
    />
  );
}

export default MatchJourneyBuckets;
