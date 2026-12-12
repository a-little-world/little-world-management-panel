import { ContentTypes } from '../Builder';
import { BackendVars, EmailCategories } from '../shared/constants';
import matchJourneyText from './text/matchJourney.json';

// Match journey: from match confirmation to match success (M).
const matchJourneyEmails = {
  'automatic-emails-m012': {
    id: 'automatic-emails-m012',
    label: 'M012 - First Conversation Reminder',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m012.preview'],
    subject: matchJourneyText['automatic-emails-m012.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m012.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m012.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m012.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m012.block-4'],
      },
      {
        type: ContentTypes.Link,
        text: matchJourneyText['automatic-emails-m012.block-5'],
        href: '{{ link_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m012.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m012.block-7'],
        href: '{{ messages_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m012.block-8'],
      },
    ],
  },
  'automatic-emails-m013': {
    id: 'automatic-emails-m013',
    label: 'M013 - Partner Waiting Reminder',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m013.preview'],
    subject: matchJourneyText['automatic-emails-m013.subject'],
    content: [
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m013.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m013.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m013.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m013.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m013.block-5'],
        href: '{{ messages_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m013.block-6'],
      },
    ],
  },
  'automatic-emails-m014': {
    id: 'automatic-emails-m014',
    label: 'M014 - Contact Reminder',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m014.preview'],
    subject: matchJourneyText['automatic-emails-m014.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m014.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m014.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m014.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m014.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m014.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m014.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m014.block-7'],
        href: '{{ messages_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m014.block-8'],
      },
    ],
  },
  'automatic-emails-m022': {
    id: 'automatic-emails-m022',
    label: 'M022 - New Message Reminder',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m022.preview'],
    subject: matchJourneyText['automatic-emails-m022.subject'],
    content: [
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m022.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m022.block-2'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m022.block-3'],
        href: BackendVars.messagesUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m022.block-4'],
      },
    ],
  },
  'automatic-emails-m023': {
    id: 'automatic-emails-m023',
    label: 'M023 - Partner Waiting Reminder',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m023.preview'],
    subject: matchJourneyText['automatic-emails-m023.subject'],
    content: [
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m023.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m023.block-2'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m023.block-3'],
        href: BackendVars.messagesUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m023.block-4'],
      },
    ],
  },
  'automatic-emails-m024': {
    id: 'automatic-emails-m024',
    label: 'M024 - No Answer Reminder',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m024.preview'],
    subject: matchJourneyText['automatic-emails-m024.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m024.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m024.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m024.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m024.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m024.block-5'],
        href: '{{ no_response_poll_url }}',
      },
      {
        type: ContentTypes.Link,
        text: matchJourneyText['automatic-emails-m024.block-6'],
        href: '{{ messages_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m024.block-7'],
      },
    ],
  },
  'automatic-emails-m025': {
    id: 'automatic-emails-m025',
    label: 'M025 - Partner Follow-up',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m025.preview'],
    subject: matchJourneyText['automatic-emails-m025.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m025.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m025.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m025.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m025.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m025.block-5'],
      },
    ],
  },
  'automatic-emails-m031': {
    id: 'automatic-emails-m031',
    label: 'M031 - Videocall Support Offer',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m031.preview'],
    subject: matchJourneyText['automatic-emails-m031.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m031.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m031.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m031.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m031.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m031.block-5'],
      },
    ],
  },
  'automatic-emails-m032': {
    id: 'automatic-emails-m032',
    label: 'M032 - Video-call Planning Reminder',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m032.preview'],
    subject: matchJourneyText['automatic-emails-m032.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m032.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m032.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m032.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m032.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m032.block-5'],
        href: BackendVars.interculturalCommunicationTrainingUrl,
      },
    ],
  },
  'automatic-emails-m033': {
    id: 'automatic-emails-m033',
    label: 'M033 - No Video-Call Update',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m033.preview'],
    subject: matchJourneyText['automatic-emails-m033.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m033.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m033.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m033.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m033.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m033.block-5'],
        href: '{{ match_removed_fm011_no_contact_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m033.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m033.block-7'],
        href: BackendVars.messagesUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m033.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m033.block-9'],
      },
    ],
  },
  'automatic-emails-m042': {
    id: 'automatic-emails-m042',
    label: 'M042 - Contact Check',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m042.preview'],
    subject: matchJourneyText['automatic-emails-m042.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m042.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m042.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m042.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m042.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m042.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m042.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m042.block-8'],
        href: '{{ still_in_contact_yes_url }}',
      },
      {
        type: ContentTypes.Link,
        text: matchJourneyText['automatic-emails-m042.block-9'],
        href: '{{ messages_url }}',
      },
    ],
  },
  'automatic-emails-m043': {
    id: 'automatic-emails-m043',
    label: 'M043 - 5 Token Milestone',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m043.preview'],
    subject: matchJourneyText['automatic-emails-m043.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m043.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m043.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m043.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m043.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m043.block-5'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m043.block-6'],
        href: BackendVars.donateUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m043.block-7'],
      },
    ],
  },
  'automatic-emails-m044': {
    id: 'automatic-emails-m044',
    label: 'M044 - Share Story Invite',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m044.preview'],
    subject: matchJourneyText['automatic-emails-m044.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m044.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m044.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m044.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m044.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m044.block-5'],
        href: '{{ share_story_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m044.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m044.block-7'],
      },
    ],
  },
  'automatic-emails-m045': {
    id: 'automatic-emails-m045',
    label: 'M045 - 10 Token Milestone',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m045.preview'],
    subject: matchJourneyText['automatic-emails-m045.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m045.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m045.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m045.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m045.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m045.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m045.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m045.block-7'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m045.block-8'],
        href: BackendVars.donateUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m045.block-9'],
      },
    ],
  },
  'automatic-emails-m046': {
    id: 'automatic-emails-m046',
    label: 'M046 - Follow-up After First Call',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m046.preview'],
    subject: matchJourneyText['automatic-emails-m046.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m046.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m046.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m046.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m046.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m046.block-5'],
        href: BackendVars.interculturalCommunicationTrainingUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m046.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m046.block-7'],
        href: BackendVars.stillInContactYesUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m046.block-8'],
      },
    ],
  },
  'automatic-emails-m051': {
    id: 'automatic-emails-m051',
    label: 'M051 - Off-Platform Contact',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m051.preview'],
    subject: matchJourneyText['automatic-emails-m051.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m051.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m051.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m051.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m051.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m051.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m051.block-6'],
      },
    ],
  },
  'automatic-emails-m053': {
    id: 'automatic-emails-m053',
    label: 'M053 - 5-week Survey',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m053.preview'],
    subject: matchJourneyText['automatic-emails-m053.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m053.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m053.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m053.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m053.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m053.block-5'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m053.block-6'],
        href: '{{ five_week_survey_url }}',
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m053.block-7'],
        href: BackendVars.stillInContactNoUrl,
      },
    ],
  },
  'automatic-emails-m054': {
    id: 'automatic-emails-m054',
    label: 'M054 - Share Story Invite',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m054.preview'],
    subject: matchJourneyText['automatic-emails-m054.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m054.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m054.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m054.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m054.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m054.block-5'],
        href: '{{ share_story_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m054.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m054.block-7'],
        href: '{{ still_in_contact_no_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m054.block-8'],
      },
    ],
  },
  'automatic-emails-m055': {
    id: 'automatic-emails-m055',
    label: 'M055 - 10-week Match Celebration',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m055.preview'],
    subject: matchJourneyText['automatic-emails-m055.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m055.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m055.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m055.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m055.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m055.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m055.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m055.block-7'],
        href: '{{ completed_match_poll_url }}',
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m055.block-8'],
        href: BackendVars.stillInContactNoUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m055.block-9'],
      },
    ],
  },
  'automatic-emails-m061': {
    id: 'automatic-emails-m061',
    label: 'M061 - Completed Match Volunteer Reactivation',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m061.preview'],
    subject: matchJourneyText['automatic-emails-m061.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m061.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m061.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m061.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m061.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m061.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m061.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m061.block-7'],
        href: BackendVars.activateSearchingUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m061.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m061.block-9'],
      },
    ],
  },
  'automatic-emails-m071': {
    id: 'automatic-emails-m071',
    label: 'M071 - Free Play Second Match Invite',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m071.preview'],
    subject: matchJourneyText['automatic-emails-m071.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m071.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m071.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m071.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m071.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m071.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m071.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m071.block-7'],
        href: BackendVars.activateSearchingUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m071.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m071.block-9'],
      },
    ],
  },
  'automatic-emails-m001': {
    id: 'automatic-emails-m001',
    label: 'M001 - Confirm Match',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m001.preview'],
    subject: matchJourneyText['automatic-emails-m001.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m001.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m001.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m001.block-3'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m001.block-4'],
        href: BackendVars.acceptMatchUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m001.block-5'],
      },
    ],
  },
  'automatic-emails-m002': {
    id: 'automatic-emails-m002',
    label: 'M002 - Confirm Match Reminder',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m002.preview'],
    subject: matchJourneyText['automatic-emails-m002.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m002.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m002.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m002.block-3'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m002.block-4'],
        href: BackendVars.acceptMatchUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m002.block-5'],
      },
    ],
  },
  'automatic-emails-m011': {
    id: 'automatic-emails-m011',
    label: 'M011 - New Match',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m011.preview'],
    subject: matchJourneyText['automatic-emails-m011.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m011.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m011.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m011.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m011.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m011.block-5'],
        href: BackendVars.partnerProfileUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m011.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m011.block-7'],
        href: BackendVars.interculturalCommunicationTrainingUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m011.block-8'],
      },
    ],
  },
  'automatic-emails-m021': {
    id: 'automatic-emails-m021',
    label: 'M021 - New Messages',
    category_id: EmailCategories.Automated,
    preview: matchJourneyText['automatic-emails-m021.preview'],
    subject: matchJourneyText['automatic-emails-m021.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: matchJourneyText['automatic-emails-m021.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m021.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: matchJourneyText['automatic-emails-m021.block-3'],
      },
      {
        type: ContentTypes.Button,
        text: matchJourneyText['automatic-emails-m021.block-4'],
        href: BackendVars.messagesUrl,
      },
    ],
  },
};

export default matchJourneyEmails;
