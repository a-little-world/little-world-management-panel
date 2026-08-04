import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../atoms/Tabs';
import AvailabilityOverview from './AvailabilityOverview';
import PhoneNumberOverview from './PhoneNumberOverview';

function UserPreferences() {
  const [searchParams, setSearchParams] = useSearchParams();
  const section = searchParams.get('section') || 'availability';

  const onSectionChange = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', 'user_preferences');
    nextParams.set('section', value);
    setSearchParams(nextParams);
  };

  return (
    <Tabs value={section} onValueChange={onSectionChange}>
      <TabsList>
        <TabsTrigger value="availability">Availability</TabsTrigger>
        <TabsTrigger value="phone_number">Phone Number</TabsTrigger>
      </TabsList>
      {section === 'availability' && (
        <TabsContent value="availability">
          <AvailabilityOverview />
        </TabsContent>
      )}
      {section === 'phone_number' && (
        <TabsContent value="phone_number">
          <PhoneNumberOverview />
        </TabsContent>
      )}
    </Tabs>
  );
}

export default UserPreferences;
