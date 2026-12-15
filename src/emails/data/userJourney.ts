import KeyImage from '../../assets/key.png';
import { ContentTypes } from '../Builder';
import { BackendVars, EmailCategories } from '../shared/constants';
import userJourneyText from './text/userJourney.json';

// User journey: signup, onboarding and matching (U), failed/ended matches (FM),
// external sessions (GRC), password reset and account deletion.
const userJourneyEmails = {
  'automatic-emails-fm001': {
    id: 'automatic-emails-fm001',
    label: 'FM001 - Proposed Match Expired',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-fm001.preview'],
    subject: userJourneyText['automatic-emails-fm001.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-fm001.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm001.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm001.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm001.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-fm001.block-5'],
        href: BackendVars.restartSearchUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm001.block-6'],
      },
    ],
  },
  'automatic-emails-fm011': {
    id: 'automatic-emails-fm011',
    label: 'FM011 - Match Removed No Contact',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-fm011.preview'],
    subject: userJourneyText['automatic-emails-fm011.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-fm011.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm011.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm011.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm011.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-fm011.block-5'],
        href: '{{ match_removed_fm011_no_contact_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm011.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm011.block-7'],
      },
    ],
  },
  'automatic-emails-fm021': {
    id: 'automatic-emails-fm021',
    label: 'FM021 - Match Ended Feedback Request',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-fm021.preview'],
    subject: userJourneyText['automatic-emails-fm021.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-fm021.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm021.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm021.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm021.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-fm021.block-5'],
        href: '{{ match_removed_fm011_no_contact_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm021.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm021.block-7'],
      },
    ],
  },
  'automatic-emails-fm022': {
    id: 'automatic-emails-fm022',
    label: 'FM022 – User Ghosted',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-fm022.preview'],
    subject: userJourneyText['automatic-emails-fm022.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-fm022.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm022.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm022.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm022.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-fm022.block-5'],
      },
    ],
  },
  'automatic-emails-u001': {
    id: 'automatic-emails-u001',
    label: 'U001 - Verify Email',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u001.preview'],
    subject: userJourneyText['automatic-emails-u001.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u001.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u001.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u001.block-3'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u001.block-4'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u001.block-5'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u001.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u001.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u001.block-8'],
      },
      {
        type: ContentTypes.Code,
        text: BackendVars.verificationCode,
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u001.block-9'],
        href: BackendVars.confirmationUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u001.block-10'],
      },
    ],
  },
  'automatic-emails-u012': {
    id: 'automatic-emails-u012',
    label: 'U012 - User Form Reminder 1',
    category_id: EmailCategories.Automated,
    subject: userJourneyText['automatic-emails-u012.subject'],
    preview: userJourneyText['automatic-emails-u012.preview'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u012.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u012.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u012.block-3'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u012.block-4'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u012.block-5'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u012.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u012.block-7'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u012.block-8'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u012.block-9'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u012.block-10'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u012.block-11'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u012.block-12'],
        href: BackendVars.userFormUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u012.block-13'],
      },
    ],
  },
  'automatic-emails-u023l': {
    id: 'automatic-emails-u023l',
    label: 'U023l - Onboarding Reminder 1',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u023l.preview'],
    subject: userJourneyText['automatic-emails-u023l.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u023l.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023l.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023l.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023l.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u023l.block-6'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023l.block-5'],
      },
    ],
  },
  'automatic-emails-u023v': {
    id: 'automatic-emails-u023v',
    label: 'U023v - Onboarding Reminder 1',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u023v.preview'],
    subject: userJourneyText['automatic-emails-u023v.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u023v.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023v.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023v.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023v.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023v.block-5'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u023v.block-6'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u023v.block-7'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u023v.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023v.block-9'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u023v.block-10'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023v.block-11'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u023v.block-12'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023v.block-13'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u023v.block-14'],
        href: '{{ self_onboarding_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u023v.block-15'],
      },
    ],
  },
  'automatic-emails-u024l': {
    id: 'automatic-emails-u024l',
    label: 'U024l - Onboarding Reminder 2',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u024l.preview'],
    subject: userJourneyText['automatic-emails-u024l.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u024l.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024l.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024l.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024l.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024l.block-5'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u024l.block-6'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024l.block-7'],
      },
    ],
  },
  'automatic-emails-u024v': {
    id: 'automatic-emails-u024v',
    label: 'U024v - Onboarding Reminder 2',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u024v.preview'],
    subject: userJourneyText['automatic-emails-u024v.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u024v.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024v.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024v.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024v.block-4'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u024v.block-5'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u024v.block-6'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u024v.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024v.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024v.block-9'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u024v.block-10'],
        href: '{{ self_onboarding_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024v.block-11'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u024v.block-12'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u024v.block-13'],
      },
    ],
  },
  'automatic-emails-u025': {
    id: 'automatic-emails-u025',
    label: 'U025 - Onboarding Reminder 3',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u025.preview'],
    subject: userJourneyText['automatic-emails-u025.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u025.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u025.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u025.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u025.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u025.block-5'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u025.block-6'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u025.block-7'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u025.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u025.block-9'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u025.block-10'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u025.block-11'],
        href: '{{ self_onboarding_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u025.block-12'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u025.block-13'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u025.block-14'],
      },
    ],
  },
  'automatic-emails-u043': {
    id: 'automatic-emails-u043',
    label: 'U043 - Onboarding Call Reminder (24h)',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u043.preview'],
    subject: userJourneyText['automatic-emails-u043.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u043.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u043.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u043.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u043.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u043.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u043.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u043.block-7'],
        href: '{{ call_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u043.block-8'],
      },
      {
        type: ContentTypes.Link,
        text: userJourneyText['automatic-emails-u043.link-reschedule'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u043.block-9'],
      },
      {
        type: ContentTypes.Link,
        text: userJourneyText['automatic-emails-u043.link-chat'],
        href: '{{ messages_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u043.block-10'],
      },
      {
        type: ContentTypes.Link,
        text: userJourneyText['automatic-emails-u043.link-password-reset'],
        href: 'https://little-world.com/forgot-password/',
      },
    ],
  },
  'automatic-emails-u044': {
    id: 'automatic-emails-u044',
    label: 'U044 - Onboarding Call Reminder (1h)',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u044.preview'],
    subject: userJourneyText['automatic-emails-u044.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u044.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u044.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u044.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u044.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u044.block-5'],
        href: '{{ call_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u044.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u044.block-8'],
      },
      {
        type: ContentTypes.Link,
        text: userJourneyText['automatic-emails-u044.ps-link-label'],
        href: '{{ prematching_call_booking_link }}',
      },
    ],
  },
  'automatic-emails-u053l': {
    id: 'automatic-emails-u053l',
    label: 'U053l - Onboarding No-Show Reminder',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u053l.preview'],
    subject: userJourneyText['automatic-emails-u053l.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u053l.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053l.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053l.block-3'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053l.block-4'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053l.block-5'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053l.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053l.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053l.block-8'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u053l.block-9'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053l.block-10'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053l.block-11'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053l.block-12'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053l.block-13'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053l.block-14'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053l.block-15'],
      },
    ],
  },
  'automatic-emails-u053v': {
    id: 'automatic-emails-u053v',
    label: 'U053v - Onboarding No-Show Reminder',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u053v.preview'],
    subject: userJourneyText['automatic-emails-u053v.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u053v.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053v.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053v.block-3'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053v.block-4'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053v.block-5'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053v.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053v.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053v.block-8'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053v.block-9'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053v.block-10'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u053v.block-11'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053v.block-12'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053v.block-13'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u053v.block-14'],
        href: '{{ self_onboarding_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u053v.block-15'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u053v.block-16'],
      },
    ],
  },
  'automatic-emails-u054': {
    id: 'automatic-emails-u054',
    label: 'U054 - Onboarding No-Show Follow-up',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u054.preview'],
    subject: userJourneyText['automatic-emails-u054.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u054.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u054.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u054.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u054.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u054.block-5'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u054.block-6'],
        href: '{{ prematching_call_booking_link }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u054.block-7'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u054.block-8'],
        href: BackendVars.messagesUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u054.block-9'],
      },
    ],
  },
  'automatic-emails-u071': {
    id: 'automatic-emails-u071',
    label: 'U071 - Onboarding completed',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u071.preview'],
    subject: userJourneyText['automatic-emails-u071.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u071.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u071.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u071.block-3'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u071.block-4'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u071.block-5'],
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['automatic-emails-u071.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u071.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u071.block-8'],
      },
      {
        type: ContentTypes.Link,
        text: userJourneyText['automatic-emails-u071.block-9'],
        href: '{{ group_calls_url }}',
      },
      {
        type: ContentTypes.Link,
        text: userJourneyText['automatic-emails-u071.block-10'],
        href: '{{ random_calls_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u071.block-11'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u071.block-12'],
      },
      {
        type: ContentTypes.Link,
        text: userJourneyText['automatic-emails-u071.block-13'],
        href: '{{ newsletter_subscribe_url }}',
      },
    ],
  },
  'automatic-emails-u072': {
    id: 'automatic-emails-u072',
    label: 'U072 - Group and Random Calls Follow-up',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u072.preview'],
    subject: userJourneyText['automatic-emails-u072.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u072.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u072.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u072.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u072.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u072.block-5'],
        href: BackendVars.groupConversationsUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u072.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u072.block-7'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u072.block-8'],
        href: '{{ random_calls_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u072.block-9'],
      },
    ],
  },
  'automatic-emails-u073': {
    id: 'automatic-emails-u073',
    label: 'U073 - Availability Reminder',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u073.preview'],
    subject: userJourneyText['automatic-emails-u073.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u073.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u073.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u073.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u073.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u073.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u073.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u073.block-7'],
        href: '{{ availability_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u073.block-8'],
      },
    ],
  },
  'automatic-emails-u074': {
    id: 'automatic-emails-u074',
    label: 'U074 - Delayed Match Reminder',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u074.preview'],
    subject: userJourneyText['automatic-emails-u074.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u074.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u074.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u074.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u074.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u074.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u074.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u074.block-7'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u074.block-8'],
        href: BackendVars.groupConversationsUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u074.block-9'],
      },
    ],
  },
  'automatic-emails-u081': {
    id: 'automatic-emails-u081',
    label: 'U081 - Matching gestartet',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u081.preview'],
    subject: userJourneyText['automatic-emails-u081.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u081.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u081.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u081.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u081.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u081.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u081.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u081.block-7'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u081.block-8'],
        href: BackendVars.groupConversationsUrl,
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u081.block-9'],
        href: 'https://home.little-world.com/#ressourcen',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u081.block-10'],
      },
    ],
  },
  'automatic-emails-u082': {
    id: 'automatic-emails-u082',
    label: 'U082 - Group and Random Calls Invitation',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u082.preview'],
    subject: userJourneyText['automatic-emails-u082.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u082.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u082.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u082.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u082.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u082.block-5'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u082.block-6'],
        href: '{{ random_calls_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u082.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u082.block-8'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u082.block-9'],
        href: BackendVars.groupConversationsUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u082.block-10'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u082.block-11'],
      },
    ],
  },
  'automatic-emails-u083': {
    id: 'automatic-emails-u083',
    label: 'U083 - Availability Reminder 2',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u083.preview'],
    subject: userJourneyText['automatic-emails-u083.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u083.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u083.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u083.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u083.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u083.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u083.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u083.block-7'],
        href: '{{ availability_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u083.block-8'],
      },
    ],
  },
  'automatic-emails-u084': {
    id: 'automatic-emails-u084',
    label: 'U084 - Delayed Match Update',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u084.preview'],
    subject: userJourneyText['automatic-emails-u084.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u084.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u084.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u084.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u084.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u084.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u084.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u084.block-7'],
        href: BackendVars.groupConversationsUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u084.block-8'],
      },
    ],
  },
  'automatic-emails-u201': {
    id: 'automatic-emails-u201',
    label: 'U201 - Happy Inactive Volunteer',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u201.preview'],
    subject: userJourneyText['automatic-emails-u201.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u201.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u201.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u201.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u201.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u201.block-5'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u201.block-6'],
        href: BackendVars.activateSearchingUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u201.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u201.block-8'],
      },
    ],
  },
  'automatic-emails-u202': {
    id: 'automatic-emails-u202',
    label: 'U202 - Happy Inactive Volunteer Follow-up',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u202.preview'],
    subject: userJourneyText['automatic-emails-u202.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u202.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u202.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u202.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u202.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u202.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u202.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u202.block-7'],
        href: BackendVars.activateSearchingUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u202.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u202.block-9'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u202.block-10'],
        href: BackendVars.randomCallsUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u202.block-11'],
      },
    ],
  },
  'automatic-emails-u203': {
    id: 'automatic-emails-u203',
    label: 'U203 - Happy Inactive Volunteer Last Chance',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u203.preview'],
    subject: userJourneyText['automatic-emails-u203.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u203.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u203.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u203.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u203.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u203.block-5'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u203.block-6'],
        href: BackendVars.randomCallsUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u203.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u203.block-8'],
      },
    ],
  },
  'reset-password': {
    id: 'reset-password',
    label: 'Reset Password',
    category_id: EmailCategories.Automated,
    subject: userJourneyText['reset-password.subject'],
    preview: userJourneyText['reset-password.preview'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['reset-password.block-1'],
      },
      {
        type: ContentTypes.Illustration,
        imgProps: {
          src: KeyImage,
          width: '72',
          alt: 'Key picture',
        },
      },
      {
        type: ContentTypes.Sentence,
        text: userJourneyText['reset-password.block-2'],
        centred: true,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['reset-password.block-3'],
        centred: true,
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['reset-password.block-4'],
        href: BackendVars.passwordResetUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['reset-password.block-5'],
      },
    ],
  },
  'automatic-emails-u013': {
    id: 'automatic-emails-u013',
    label: 'U013 - User Form Reminder 2',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-u013.preview'],
    subject: userJourneyText['automatic-emails-u013.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-u013.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u013.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u013.block-3'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-u013.block-4'],
        href: BackendVars.userFormUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-u013.block-5'],
      },
    ],
  },
  // GRC: external sessions (Adventsgespräche). A landing signup is confirmed by mail (GRC01, or
  // GRC02 when the address has an account), then the access link is sent (GRC03).
  'automatic-emails-grc01': {
    id: 'automatic-emails-grc01',
    label: 'GRC01 - External Session Sign-up: Confirm Email',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-grc01.preview'],
    subject: userJourneyText['automatic-emails-grc01.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-grc01.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc01.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc01.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc01.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-grc01.block-5'],
        href: BackendVars.partnerEventVerifyUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc01.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc01.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc01.block-8'],
      },
    ],
  },
  'automatic-emails-grc02': {
    id: 'automatic-emails-grc02',
    label: 'GRC02 - External Session Sign-up: Confirm Participation (Account)',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-grc02.preview'],
    subject: userJourneyText['automatic-emails-grc02.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-grc02.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc02.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc02.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc02.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-grc02.block-5'],
        href: BackendVars.partnerEventVerifyUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc02.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc02.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc02.block-8'],
      },
    ],
  },
  'automatic-emails-grc03': {
    id: 'automatic-emails-grc03',
    label: 'GRC03 - External Session Access Link',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-grc03.preview'],
    subject: userJourneyText['automatic-emails-grc03.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-grc03.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc03.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc03.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc03.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-grc03.block-5'],
        href: BackendVars.partnerEventAccessUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc03.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc03.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc03.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc03.block-9'],
      },
    ],
  },
  // GRC reminders, 24 hours and 1 hour before the session, with the access link: a landing
  // signup's opens the partner page (GRC04), a learner booking's the session in the app (GRC05).
  'automatic-emails-grc04': {
    id: 'automatic-emails-grc04',
    label: 'GRC04 - External Session Reminder (Partner)',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-grc04.preview'],
    subject: userJourneyText['automatic-emails-grc04.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-grc04.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc04.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc04.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc04.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-grc04.block-5'],
        href: BackendVars.partnerEventAccessUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc04.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc04.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc04.block-8'],
      },
    ],
  },
  'automatic-emails-grc05': {
    id: 'automatic-emails-grc05',
    label: 'GRC05 - External Session Reminder (Learner)',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-grc05.preview'],
    subject: userJourneyText['automatic-emails-grc05.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-grc05.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc05.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc05.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc05.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-grc05.block-5'],
        href: BackendVars.partnerEventAccessUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc05.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc05.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc05.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc05.block-9'],
      },
    ],
  },
  // One day after a guest finishes a call in the external session they signed up for.
  'automatic-emails-grc06': {
    id: 'automatic-emails-grc06',
    label: 'GRC06 - External Session Account Offer (Guest)',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['automatic-emails-grc06.preview'],
    subject: userJourneyText['automatic-emails-grc06.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['automatic-emails-grc06.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-7'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-8'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-grc06.block-9'],
        href: BackendVars.partnerEventAccountUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-10'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-11'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-12'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['automatic-emails-grc06.block-13'],
        href: BackendVars.donateUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['automatic-emails-grc06.block-14'],
      },
    ],
  },
  'account-deleted': {
    id: 'account-deleted',
    label: 'Account Deleted',
    category_id: EmailCategories.Automated,
    preview: userJourneyText['account-deleted.preview'],
    subject: userJourneyText['account-deleted.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: userJourneyText['account-deleted.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['account-deleted.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['account-deleted.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['account-deleted.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: userJourneyText['account-deleted.block-5'],
        href: 'https://little-world.com/sign-up/',
      },
      {
        type: ContentTypes.Paragraph,
        text: userJourneyText['account-deleted.block-6'],
      },
    ],
  },
};

export default userJourneyEmails;
