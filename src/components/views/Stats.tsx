import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { usePanelCapability } from '../../helpers/panelCapabilities';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../atoms/Tabs';
import Highlights from '../blocks/stats/Highlights';
import KPIsDashboard from '../blocks/stats/KPIsDashboard';
import MatchesStats from '../blocks/stats/MatchesStats';
import { MatchJourneyOverview } from '../blocks/stats/MatchJourneyOverview';
import ProposalStats from '../blocks/stats/ProposalStats';
import { RangedDataGraph } from '../blocks/stats/RangedDataGraph';
import ReportsDashboard from '../blocks/stats/reports/ReportsDashboard';
import { UserJourneyOverview } from '../blocks/stats/UserJourneyOverview';
import UserPreferences from '../blocks/stats/UserPreferences';

function Stats() {
  let [searchParams, setSearchParams] = useSearchParams();
  const canExport = usePanelCapability('export');
  const requestedTab = searchParams.get('tab') || 'kpis';
  // The Reports tab is nothing but downloads.
  const tab = requestedTab === 'reports' && !canExport ? 'kpis' : requestedTab;

  const onTabChange = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', value);
    if (value === 'user_preferences') {
      if (!nextParams.get('section')) {
        nextParams.set('section', 'general');
      }
    } else {
      nextParams.delete('section');
    }
    setSearchParams(nextParams);
  };

  return (
    <Tabs value={tab} onValueChange={onTabChange}>
      <TabsList>
        <TabsTrigger value="kpis">KPIs</TabsTrigger>
        <TabsTrigger value="highlights">Highlights</TabsTrigger>
        <TabsTrigger value="matches">Matches</TabsTrigger>
        <TabsTrigger value="proposals">Proposals</TabsTrigger>
        <TabsTrigger value="user-journey">User Journey</TabsTrigger>
        <TabsTrigger value="match-journey">Match Journey</TabsTrigger>
        <TabsTrigger value="graphs">Graphs</TabsTrigger>
        {canExport && <TabsTrigger value="reports">Reports</TabsTrigger>}
        <TabsTrigger value="user_preferences">
          User Profile &Preferences
        </TabsTrigger>
      </TabsList>
      {tab === 'kpis' && (
        <TabsContent value="kpis">
          <KPIsDashboard />
        </TabsContent>
      )}
      {tab === 'user-journey' && (
        <TabsContent value="user-journey">
          <UserJourneyOverview />
        </TabsContent>
      )}
      {tab === 'match-journey' && (
        <TabsContent value="match-journey">
          <MatchJourneyOverview />
        </TabsContent>
      )}
      {tab === 'highlights' && (
        <TabsContent value="highlights">
          <Highlights />
        </TabsContent>
      )}
      {tab === 'matches' && (
        <TabsContent value="matches">
          <MatchesStats />
        </TabsContent>
      )}
      {tab === 'proposals' && (
        <TabsContent value="proposals">
          <ProposalStats />
        </TabsContent>
      )}
      {tab === 'graphs' && (
        <TabsContent value="graphs">
          <RangedDataGraph />
        </TabsContent>
      )}
      {tab === 'reports' && (
        <TabsContent value="reports">
          <ReportsDashboard />
        </TabsContent>
      )}
      {tab === 'user_preferences' && (
        <TabsContent value="user_preferences">
          <UserPreferences />
        </TabsContent>
      )}
    </Tabs>
  );
}

export default Stats;
