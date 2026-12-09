import footerBannerImage from '../../assets/email-footer-banner.png';
import Logo from '../../assets/logoWithText.png';
import PatenmatchBanner from '../../assets/patenmatchBanner.png';
import PatenmatchLogo from '../../assets/patenmatchLogo.png';

export const BackendVars = {
  date: '{{ date }}',
  firstName: '{{ first_name }}',
  secondName: '{{ second_name }}',
  email: '{{ email }}',
  partnerName: '{{ partner_first_name }}',
  verificationCode: '{{ verification_code }}',

  // urls
  acceptMatchUrl: '{{ accept_match_url }}',
  passwordResetUrl: '{{ reset_password_url }}',
  confirmContactUrl: '{{ confirm_in_contact_url }}',
  messagesUrl: '{{ messages_url }}',
  profileUrlUrl: '{{ profile_link_url }}',
  loginUrl: 'https://little-world.com/login',
  activateSearchingUrl: '{{ activate_searching_url }}',
  randomCallsUrl: '{{ random_calls_url }}',
  partnerProfileUrl: '{{ partner_profile_url }}',
  restartSearchUrl: '{{ restart_search_url }}',
  confirmationUrl: '{{ verification_url }}',
  userFormUrl: '{{ user_form_url }}',
  linkUrl: '{{ link_url }}',
  unsubscribeUrl: '{{ unsubscribe_url }}',
  stillInContactYesUrl: '{{ still_in_contact_yes_url }}',
  stillInContactNoUrl: '{{ still_in_contact_no_url }}',
  interculturalCommunicationTrainingUrl:
    '{{ intercultural_communication_training_url }}',
  groupConversationsUrl: '{{ group_conversations_url }}',
  donateUrl: '{{ donate_url }}',
  // external sessions (Adventsgespräche): the confirmation link, the access link, and the
  // day-after link that turns a guest into a full account
  partnerEventVerifyUrl: '{{ verify_url }}',
  partnerEventAccessUrl: '{{ sign_in_url }}',
  partnerEventAccountUrl: '{{ account_url }}',
};

export const THEMES = {
  little_world: {
    contactUrl: 'https://home.little-world.com/kontakt',
    privacyUrl: 'https://home.little-world.com/de/datenschutz',
    from: 'Dein Little World Team',
    footerText: 'A Little World gUG, little-world.com',
    footerBannerImage,
    logo: Logo,
    logoAlt: 'Little World logo',
    logoHeight: 40.35,
    logoWidth: 144,
    socials: {
      instagram: 'https://www.instagram.com/littleworld_de',
      facebook: 'https://www.facebook.com/LittleWorld.NonProfit',
      linkedin: 'https://www.linkedin.com/company/little-world/',
    },
  },
  patenmatch: {
    contactUrl: 'mailto:oliver.berlin@patenmatch.de',
    privacyUrl: 'https://home.little-world.com/de/datenschutz',
    from: 'Dein Patenmatch Team',
    footerText:
      'Patenmatch.de is provided by A Little World gUG, patenmatch.de',
    footerBannerImage: PatenmatchBanner,
    logo: PatenmatchLogo,
    logoAlt: 'Patenmatch logo',
    logoHeight: null,
    logoWidth: 176,
  },
};

export type EmailCategories = Record<
  string,
  { id: string; unsubscribe: boolean }
>;

export type EmailConfig = {
  categories: EmailCategories;
  emails: Record<string, { notification_category: string | null }>;
};

export const EMAIL_CONFIG_ENDPOINT = '/api/matching/emails/config/';
export const EMAIL_CATEGORIES_ENDPOINT = '/api/matching/emails/categories/';

export const getUnsubscribeUrl = (
  categories: EmailCategories | undefined,
  categoryId: string | null | undefined,
) =>
  categoryId && categories?.[categoryId]?.unsubscribe
    ? BackendVars.unsubscribeUrl
    : undefined;

export const getAutomatedEmailUnsubscribeUrl = (
  config: EmailConfig | undefined,
  emailId: string,
) =>
  getUnsubscribeUrl(
    config?.categories,
    config?.emails[emailId]?.notification_category,
  );
