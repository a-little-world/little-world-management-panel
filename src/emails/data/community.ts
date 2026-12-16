import { ContentTypes } from '../Builder';
import { BackendVars, EmailCategories } from '../shared/constants';
import communityText from './text/community.json';

const communityEmails = {
  // Monday 08:00: the group calls (and, with access, random calls) the user can join this week.
  // The lists are built per user in management/community_events_email.py.
  'automatic-emails-community-weekly': {
    id: 'automatic-emails-community-weekly',
    label: 'Community Weekly - Group calls this week',
    category_id: EmailCategories.Community,
    preview: communityText['automatic-emails-community-weekly.preview'],
    subject: communityText['automatic-emails-community-weekly.subject'],
    content: [
      {
        type: ContentTypes.Title,
        text: communityText['automatic-emails-community-weekly.block-1'],
      },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-2'],
      },
      // Intro: learners and volunteers get their own line.
      { type: ContentTypes.TemplateTag, text: '{% if is_volunteer %}' },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-4'],
      },
      { type: ContentTypes.TemplateTag, text: '{% else %}' },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-3'],
      },
      { type: ContentTypes.TemplateTag, text: '{% endif %}' },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-5'],
      },
      // Random calls: only users with random calls access get these lists.
      {
        type: ContentTypes.TemplateTag,
        text: '{% if random_call_weekdays or random_call_weekend %}',
      },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-6'],
      },
      {
        type: ContentTypes.TemplateTag,
        text: '{% for session in random_call_weekdays %}',
      },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-7'],
      },
      { type: ContentTypes.TemplateTag, text: '{% endfor %}' },
      { type: ContentTypes.TemplateTag, text: '{% if random_call_weekend %}' },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-8'],
      },
      {
        type: ContentTypes.TemplateTag,
        text: '{% for session in random_call_weekend %}',
      },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-7'],
      },
      { type: ContentTypes.TemplateTag, text: '{% endfor %}' },
      { type: ContentTypes.TemplateTag, text: '{% endif %}' },
      {
        type: ContentTypes.Button,
        text: communityText['automatic-emails-community-weekly.block-9'],
        href: BackendVars.randomCallsUrl,
      },
      { type: ContentTypes.TemplateTag, text: '{% endif %}' },
      // Group calls: one entry per event (or group of events), with each session this week.
      { type: ContentTypes.TemplateTag, text: '{% if group_events %}' },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-10'],
      },
      {
        type: ContentTypes.TemplateTag,
        text: '{% for event in group_events %}',
      },
      {
        type: ContentTypes.Sentence,
        bold: true,
        text: communityText['automatic-emails-community-weekly.block-11'],
      },
      {
        type: ContentTypes.TemplateTag,
        text: '{% for session in event.sessions %}',
      },
      // The last session is a paragraph, so its bottom margin separates this event from the next.
      { type: ContentTypes.TemplateTag, text: '{% if forloop.last %}' },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-12'],
      },
      { type: ContentTypes.TemplateTag, text: '{% else %}' },
      {
        type: ContentTypes.Sentence,
        text: communityText['automatic-emails-community-weekly.block-12'],
      },
      { type: ContentTypes.TemplateTag, text: '{% endif %}' },
      { type: ContentTypes.TemplateTag, text: '{% endfor %}' },
      { type: ContentTypes.TemplateTag, text: '{% endfor %}' },
      {
        type: ContentTypes.Paragraph,
        text: communityText['automatic-emails-community-weekly.block-13'],
      },
      {
        type: ContentTypes.Button,
        text: communityText['automatic-emails-community-weekly.block-14'],
        href: BackendVars.groupCallsUrl,
      },
      { type: ContentTypes.TemplateTag, text: '{% endif %}' },
    ],
  },
};

export default communityEmails;
