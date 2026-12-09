import { ContentTypes } from '../Builder';
import { BackendVars, EmailCategories } from '../shared/constants';
import otherText from './text/other.json';

// Automated emails outside the user and match journeys: one-off and app invites.
const otherEmails = {
  // One-off (Dec 2026): M061 adapted for volunteers who were already success-idle before M061
  // launched. Sent by `manage.py send_volunteer_thanks_2026`, not by a scheduled task.
  'oneoff-volunteer-thanks-2026': {
    id: 'oneoff-volunteer-thanks-2026',
    label: 'One-off 2026 - Volunteer Thanks & Reactivation',
    category_id: EmailCategories.Automated,
    preview: otherText['oneoff-volunteer-thanks-2026.preview'],
    subject: otherText['oneoff-volunteer-thanks-2026.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: otherText['oneoff-volunteer-thanks-2026.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-7'],
      },
      {
        type: ContentTypes.Button,
        text: otherText['oneoff-volunteer-thanks-2026.block-8'],
        href: BackendVars.activateSearchingUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-9'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-10'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-11'],
      },
      {
        type: ContentTypes.Button,
        text: otherText['oneoff-volunteer-thanks-2026.block-12'],
        href: BackendVars.randomCallsUrl,
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-13'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['oneoff-volunteer-thanks-2026.block-14'],
      },
    ],
  },
  'automatic-emails-native-app-beta-android': {
    id: 'automatic-emails-native-app-beta-android',
    label: 'Native App Beta Invite (Android)',
    category_id: EmailCategories.Automated,
    preview: otherText['automatic-emails-native-app-beta-android.preview'],
    subject: otherText['automatic-emails-native-app-beta-android.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: otherText['automatic-emails-native-app-beta-android.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-android.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-android.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-android.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-android.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-android.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: otherText['automatic-emails-native-app-beta-android.block-7'],
        href: '{{ android_beta_app_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-android.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-android.block-9'],
      },
      {
        type: ContentTypes.Link,
        text: otherText[
          'automatic-emails-native-app-beta-android.block-10'
        ],
        href: '{{ native_app_repo_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText[
          'automatic-emails-native-app-beta-android.block-11'
        ],
      },
      {
        type: ContentTypes.Link,
        text: otherText[
          'automatic-emails-native-app-beta-android.block-12'
        ],
        href: '{{ native_app_bug_report_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText[
          'automatic-emails-native-app-beta-android.block-13'
        ],
      },
      {
        type: ContentTypes.Link,
        text: 'Zum Support-Chat',
        href: '{{ messages_url }}',
      },
    ],
  },
  'automatic-emails-native-app-beta-ios': {
    id: 'automatic-emails-native-app-beta-ios',
    label: 'Native App Beta Invite (iOS)',
    category_id: EmailCategories.Automated,
    preview: otherText['automatic-emails-native-app-beta-ios.preview'],
    subject: otherText['automatic-emails-native-app-beta-ios.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: otherText['automatic-emails-native-app-beta-ios.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-6'],
      },
      {
        type: ContentTypes.Button,
        text: otherText['automatic-emails-native-app-beta-ios.block-7'],
        href: '{{ ios_beta_app_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-8'],
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-9'],
      },
      {
        type: ContentTypes.Link,
        text: otherText['automatic-emails-native-app-beta-ios.block-10'],
        href: '{{ native_app_repo_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-11'],
      },
      {
        type: ContentTypes.Link,
        text: otherText['automatic-emails-native-app-beta-ios.block-12'],
        href: '{{ native_app_bug_report_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: otherText['automatic-emails-native-app-beta-ios.block-13'],
      },
      {
        type: ContentTypes.Link,
        text: 'Zum Support-Chat',
        href: '{{ messages_url }}',
      },
    ],
  },
};

export default otherEmails;
