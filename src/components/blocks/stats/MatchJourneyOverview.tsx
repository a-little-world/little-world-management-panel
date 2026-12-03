import { Text, TextTypes } from '@a-little-world/little-world-design-system';
import React from 'react';

import {
  Container,
  Description,
  Sections,
  useMatchSuccessPageHeader,
} from './JourneyStyles';
import MatchJourneyBuckets from './MatchJourneyBuckets';

export function MatchJourneyOverview() {
  useMatchSuccessPageHeader();
  return (
    <Container>
      <Text type={TextTypes.Body3} center bold tag="h1">
        Match Journey Overview
      </Text>
      <Description center>
        {`All the numbers in these overviews <bold>are live statistics</bold> and are <bold>filtered down to the current users access</bold>.`}
      </Description>
      <Sections>
        <MatchJourneyBuckets version="v6" />
        <MatchJourneyBuckets version="v5" />
      </Sections>
    </Container>
  );
}
