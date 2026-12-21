import { UserProfile } from '../components/blocks/ObjectHistory';
import { apiFetch } from './helpers';
import { RelatedUserProfile, TaskStatus } from './supportTasks';

export const ADMIN_FEEDBACK_ENDPOINT = '/api/admin/help_messages/';

export type FeedbackKind =
  | 'general'
  | 'technical'
  | 'call_quality'
  | 'report_user'
  | 'report_partner';

export const FEEDBACK_KIND_LABELS: Record<FeedbackKind, string> = {
  general: 'General',
  technical: 'Bug',
  call_quality: 'Call quality',
  report_user: 'User report',
  report_partner: 'Partner report',
};

export const FEEDBACK_PLATFORM_LABELS: Record<string, string> = {
  web: 'Web',
  native: 'Native',
};

export interface AdminFeedback {
  id: number;
  kind: FeedbackKind;
  message: string;
  keywords: string[];
  rating: number | null;
  device_info: Record<string, string | number | boolean | null>;
  origin: string | null;
  status: TaskStatus;
  github_issue_url: string;
  created_at: string;
  user_profile: UserProfile | null;
  reported_user_profile: UserProfile | null;
}

export interface AdminFeedbackDetail extends AdminFeedback {
  user_profile: RelatedUserProfile | null;
  reported_user_profile: RelatedUserProfile | null;
  attachments: string[];
  support_task_id: number | null;
}

export interface AdminFeedbackList {
  results: AdminFeedback[];
  page: number;
  page_size: number;
  pages_total: number;
  results_total: number;
  next_page: number | null;
  previous_page: number | null;
  first_page: number;
  last_page: number;
}

export const fetchFeedback = (queryString: string) =>
  apiFetch<AdminFeedbackList>(
    queryString
      ? `${ADMIN_FEEDBACK_ENDPOINT}?${queryString}`
      : ADMIN_FEEDBACK_ENDPOINT,
    { method: 'GET' },
  );

export const fetchFeedbackDetail = (id: number) =>
  apiFetch<AdminFeedbackDetail>(`${ADMIN_FEEDBACK_ENDPOINT}${id}/`, {
    method: 'GET',
  });

export const createFeedbackSupportTask = (id: number) =>
  apiFetch<AdminFeedbackDetail>(
    `${ADMIN_FEEDBACK_ENDPOINT}${id}/support_task/`,
    {
      method: 'POST',
    },
  );

export const updateFeedback = (
  id: number,
  payload: Pick<AdminFeedback, 'status' | 'github_issue_url'>,
) =>
  apiFetch<AdminFeedbackDetail>(`${ADMIN_FEEDBACK_ENDPOINT}${id}/`, {
    method: 'PATCH',
    body: payload,
  });
