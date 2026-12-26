import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../atoms/Tabs';
import AvailabilityOverview from './AvailabilityOverview';
import GeneralOverview from './GeneralOverview';
import LocationOverview from './LocationOverview';

function UserPreferences() {
  const [searchParams, setSearchParams] = useSearchParams();
  const section = searchParams.get('section') || 'general';

  const onSectionChange = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', 'user_preferences');
    nextParams.set('section', value);
    setSearchParams(nextParams);
  };

  return (
    <Tabs value={section} onValueChange={onSectionChange}>
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="availability">Availability</TabsTrigger>
        <TabsTrigger value="location">Location</TabsTrigger>
      </TabsList>
      {section === 'availability' && (
        <TabsContent value="availability">
          <AvailabilityOverview />
        </TabsContent>
      )}
      {section === 'general' && (
        <TabsContent value="general">
          <GeneralOverview />
        </TabsContent>
      )}
      {section === 'location' && (
        <TabsContent value="location">
          <LocationOverview />
        </TabsContent>
      )}
    </Tabs>
  );
}

export default UserPreferences;
