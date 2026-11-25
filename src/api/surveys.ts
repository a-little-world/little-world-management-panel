import { apiFetch, apiFetchText } from './helpers';

/**
 * Survey campaigns are configuration: audience, window, cadence, questions and copy all live
 * on the row, so launching a survey is a form here rather than a deploy.
 */

export const ADMIN_SURVEY_CAMPAIGNS_ENDPOINT = '/api/admin/survey_campaigns/';

/** German is required; English falls back to it, so a German-only campaign is complete. */
export type LocalizedText = {
  de?: string;
  en?: string;
};

export type SurveyQuestionType = 'rating' | 'text' | 'choice' | 'multiselect';

export interface SurveyChoiceOption {
  value: string;
  label: LocalizedText;
}

export interface SurveyQuestion {
  /** Assigned on save. Omit on new questions; send back whatever the campaign already has. */
  id?: string;
  type: SurveyQuestionType;
  required: boolean;
  label: LocalizedText;
  placeholder?: LocalizedText;
  options?: SurveyChoiceOption[];
  /** Stars for this rating question. Falls back to the campaign scale on older rows. */
  scale?: number;
}

export interface SurveyCampaignCopy {
  title: LocalizedText;
  description: LocalizedText;
  submit_button: LocalizedText;
  after_submit_title?: LocalizedText;
  after_submit_text?: LocalizedText;
}

export type SurveyAudienceType = 'all' | 'company' | 'filter';
/**
 * Mirrors `SurveyCampaign.Trigger`. `event:call_ended` is the *non*-qualifying trigger — the
 * value predates the split into short/long calls and is kept so existing campaigns still work.
 */
export type SurveyTrigger =
  | 'on_session'
  | 'event:call_ended'
  | 'event:qualifying_call_ended'
  | 'none';

/** Public path on the main app. Staff can open it when `available_via_link` is on. */
export const surveyPublicPath = (slug: string) => `/app/surveys/${slug}`;

export const surveyPublicUrl = (slug: string) =>
  `${typeof window === 'undefined' ? '' : window.location.origin}${surveyPublicPath(slug)}`;
export type SurveyEligibleAfterEvent =
  | ''
  | 'onboarded'
  | 'first_qualifying_call'
  | 'match_created'
  | 'halfway_match_success'
  | 'match_success'
  | 'first_qualifying_call_per_match';
export type SurveyRepeatScope = 'user' | 'context';
export type SurveyContextType = '' | 'live_session' | 'match';

export interface SurveyAudienceFilterOption {
  value: string;
  label: string;
}

/**
 * The campaign form's dropdown contents, served by the backend rather than restated here.
 * `triggers` and `eligibleAfterEvents` are `SurveyCampaign.Trigger` / `EligibleAfterEvent`
 * verbatim, so a new member shows up in the UI without a frontend change.
 */
export interface SurveyAudienceOptions {
  companies: string[];
  filters: SurveyAudienceFilterOption[];
  triggers: SurveyAudienceFilterOption[];
  eligible_after_events: SurveyAudienceFilterOption[];
}

export interface SurveyCampaignPayload {
  slug: string;
  name: string;
  copy: SurveyCampaignCopy;
  questions: SurveyQuestion[];
  audience_type: SurveyAudienceType;
  audience_value: string;
  trigger: SurveyTrigger;
  eligible_after_event: SurveyEligibleAfterEvent;
  eligible_after_since: string | null;
  repeat_scope: SurveyRepeatScope;
  context_type: SurveyContextType;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  max_shows: number;
  available_via_link: boolean;
  /** Closable title and text shown after a successful answer. */
  show_after_submit: boolean;
}

export interface SurveyCampaign extends SurveyCampaignPayload {
  id: number;
  /** Read-only fallback stars for rating questions saved without a scale of their own. */
  scale: number;
  created_at: string;
  updated_at: string;
  /** Offers created. */
  offered: number;
  /** Offers the user answered. */
  answered: number;
  /** Offers the client confirmed it displayed — flat at 0 means delivery is broken. */
  rendered: number;
  /** What still blocks activation. Empty means the campaign can go live. */
  missing_copy: string[];
  /** Question ids with answers: their id and type are frozen. */
  locked_questions?: string[];
  audience_label?: string;
}

export const fetchSurveyCampaigns = () =>
  apiFetch<SurveyCampaign[]>(ADMIN_SURVEY_CAMPAIGNS_ENDPOINT, {
    method: 'GET',
  });

export const fetchSurveyAudienceOptions = () =>
  apiFetch<SurveyAudienceOptions>(
    `${ADMIN_SURVEY_CAMPAIGNS_ENDPOINT}options/`,
    { method: 'GET' },
  );

export const fetchSurveyCampaign = (id: number) =>
  apiFetch<SurveyCampaign>(`${ADMIN_SURVEY_CAMPAIGNS_ENDPOINT}${id}/`, {
    method: 'GET',
  });

export const createSurveyCampaign = (payload: SurveyCampaignPayload) =>
  apiFetch<SurveyCampaign>(ADMIN_SURVEY_CAMPAIGNS_ENDPOINT, {
    method: 'POST',
    body: payload,
  });

export const updateSurveyCampaign = (
  id: number,
  payload: SurveyCampaignPayload,
) =>
  apiFetch<SurveyCampaign>(`${ADMIN_SURVEY_CAMPAIGNS_ENDPOINT}${id}/`, {
    method: 'PATCH',
    body: payload,
  });

export const ADMIN_SURVEY_RESPONSES_ENDPOINT = '/api/admin/survey_responses/';
export const ADMIN_SURVEY_RESPONSES_EXPORT_ENDPOINT =
  '/api/admin/survey_responses/export/';

export interface SurveyFilterOption {
  label: string;
  value: string;
}

export type SurveyResponseStatus =
  | 'shown'
  | 'submitted'
  | 'dismissed'
  | 'expired';

export type SurveyDeliveryChannel = 'pending' | 'link';

export type SurveyAnswerValue = number | string | string[];

export interface SurveyRatingMean {
  id: string;
  label: string;
  scale: number;
  mean: number | null;
  n: number;
}

export interface SurveyResponseSummary {
  offered: number;
  answered: number;
  rating_means: SurveyRatingMean[];
}

export interface AdminSurveyResponse {
  id: number;
  campaign_id: number;
  campaign_name: string;
  user_id: number;
  user_email: string;
  status: SurveyResponseStatus;
  delivery_channel: SurveyDeliveryChannel;
  shown_count: number;
  opened_at: string | null;
  answers: Record<string, SurveyAnswerValue>;
  questions: SurveyQuestion[];
  created_at: string;
  submitted_at: string | null;
}

export interface AdminSurveyResponseList {
  count: number;
  page: number;
  next?: string | null;
  previous?: string | null;
  results: AdminSurveyResponse[];
  page_size: number;
  pages_total: number;
  next_page: number | null;
  previous_page: number | null;
  last_page: number;
  first_page: number;
  items_total: number;
  results_total: number;
  campaign_options: SurveyFilterOption[];
  status_options: SurveyFilterOption[];
  summary: SurveyResponseSummary | null;
}

export const fetchSurveyResponses = (queryString: string) =>
  apiFetch<AdminSurveyResponseList>(
    queryString
      ? `${ADMIN_SURVEY_RESPONSES_ENDPOINT}?${queryString}`
      : ADMIN_SURVEY_RESPONSES_ENDPOINT,
    { method: 'GET' },
  );

/** Same filters as the table, including the email search; the CSV never contains emails. */
export const fetchSurveyResponsesCsv = (queryString: string) =>
  apiFetchText(
    queryString
      ? `${ADMIN_SURVEY_RESPONSES_EXPORT_ENDPOINT}?${queryString}`
      : ADMIN_SURVEY_RESPONSES_EXPORT_ENDPOINT,
  );
