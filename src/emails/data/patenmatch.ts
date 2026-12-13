import { ContentTypes } from '../Builder';
import { EmailCategories } from '../shared/constants';
import patenmatchTexts from './text/patenmatch.json';

const patenmatchEmails = {
  'patenmatch-signup': {
    id: 'patenmatch-signup',
    label: 'Patenmatch Signup Welcome',
    sender_id: 'info-patenmatch',
    category_id: EmailCategories.AutomatedPatenmatch,
    theme: 'patenmatch',
    preview: patenmatchTexts['patenmatch-signup.preview'],
    subject: patenmatchTexts['patenmatch-signup.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: patenmatchTexts['patenmatch-signup.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-signup.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-signup.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-signup.block-4'],
      },
      {
        type: ContentTypes.Button,
        text: patenmatchTexts['patenmatch-signup.block-match-link-text'],
        href: '{{ patenmatch_email_verification_url }}',
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-signup.block-6'],
      },
    ],
  },
  'patenmatch-orga-forward-user': {
    id: 'patenmatch-orga-forward-user',
    label: 'Patenmatch Organization Forward User',
    category_id: EmailCategories.AutomatedPatenmatch,
    theme: 'patenmatch',
    sender_id: 'info-patenmatch',
    preview: patenmatchTexts['patenmatch-orga-forward-user.preview'],
    subject: patenmatchTexts['patenmatch-orga-forward-user.subject'],
    content: [
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-orga-forward-user.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-orga-forward-user.block-2'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-orga-forward-user.block-3'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-orga-forward-user.block-4'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-orga-forward-user.block-5'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-orga-forward-user.block-6'],
      },
      {
        type: ContentTypes.Paragraph,
        text: patenmatchTexts['patenmatch-orga-forward-user.block-7'],
      },
    ],
  },
};

export default patenmatchEmails;
