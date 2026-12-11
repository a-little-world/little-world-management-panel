import communityEmails from './community';
import marketingEmails from './marketing';
import matchJourneyEmails from './matchJourney';
import otherEmails from './other';
import partnershipsEmails from './partnerships';
import patenmatchEmails from './patenmatch';
import userJourneyEmails from './userJourney';

export default {
  ...patenmatchEmails,
  ...userJourneyEmails,
  ...matchJourneyEmails,
  ...otherEmails,
  ...communityEmails,
  ...partnershipsEmails,
  ...marketingEmails,
};
