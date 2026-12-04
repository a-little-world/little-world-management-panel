import type { BucketDisplayMeta, FunnelMergeGroup } from '../helpers/stats';

/**
 * Frontend mirror of ``management.analytics.user_journey.funnels.SIGNUP_FUNNEL``.
 *
 * Labels and descriptions are owned by ``management.analytics.user_journey.catalog``.
 * This mirror exists until the server emits ``FunnelDefinition.display_meta()``;
 * keep it in sync with the catalog until then.
 *
 * Stage semantics: each bar is the membership count of that stage
 * (users who reached it). No subtraction. Deleted accounts count in every
 * stage they reached.
 *
 * Snapshot: signup-date cohort classified by current state.
 */
export const SIGNUP_FUNNEL_ID = 'user-signup-funnel';
export const SIGNUP_FUNNEL_TITLE = 'User Signup Funnel';
export const SIGNUP_FUNNEL_MODE = 'stage' as const;

export const SIGNUP_FUNNEL_FILTERS: string[] = [
  'funnel__all',
  'funnel__email_verified',
  'funnel__form_completed',
  'funnel__eligible_for_onboarding',
  'funnel__onboarding_started',
  'funnel__onboarded',
];

/**
 * Stage → deleted accounts whose last stage it was (``FunnelStep.dropout_list_id``).
 * Shown as a part of that stage's bar, never as a bar of its own. Disjoint across
 * stages; "Onboarded" has none, so nothing is shown after it.
 */
export const SIGNUP_FUNNEL_DROPOUTS: Record<string, string> = {
  funnel__all: 'funnel__deleted_before_email_verification',
  funnel__email_verified: 'funnel__deleted_before_form_completion',
  funnel__form_completed: 'funnel__deleted_while_ineligible',
  funnel__eligible_for_onboarding: 'funnel__deleted_before_onboarding_started',
  funnel__onboarding_started: 'funnel__deleted_before_onboarded',
};

/**
 * Cohort totals shown above the chart, never as bars (``FunnelDefinition.summary_list_ids``).
 * The bars only show accounts deleted before completing onboarding; this line also
 * shows those deleted after it, who count as onboarded.
 */
export const SIGNUP_FUNNEL_DELETED_SUMMARY = {
  total: 'funnel__deleted',
  afterOnboarding: 'funnel__deleted_after_onboarding',
} as const;

/** Stage funnel has no merge groups — onboarding started is one stage query. */
export const SIGNUP_FUNNEL_MERGE_GROUPS: FunnelMergeGroup[] = [];

export const USER_SIGNUP_FUNNEL_BUCKET_META: Record<string, BucketDisplayMeta> =
  {
    funnel__all: {
      label: 'Total registered users',
      description:
        'All users in the pre-filtered cohort, except guest accounts (ordered by date joined).',
    },
    funnel__email_verified: {
      label: 'Email verified',
      description: 'Users who verified their email.',
    },
    funnel__form_completed: {
      label: 'Form completed',
      description:
        'Users who completed the registration form (includes A1/A2 German / outside-DE).',
    },
    funnel__eligible_for_onboarding: {
      label: 'Eligible for onboarding',
      description:
        'Form-complete users not blocked by an active ineligibility reason (A1/A2 German or residence outside DE, unless forced eligible).',
    },
    funnel__onboarding_started: {
      label: 'Onboarding started',
      description:
        'Users who booked a call or started self-onboarding (includes already onboarded).',
    },
    funnel__onboarded: {
      label: 'Onboarded users',
      description: 'Users who completed onboarding.',
    },
    funnel__deleted: {
      label: 'Deleted accounts',
      description:
        'All deleted accounts in the cohort, whatever stage they reached.',
    },
    funnel__deleted_after_onboarding: {
      label: 'Deleted after onboarding',
      description:
        'Deleted accounts that had completed onboarding. They count as onboarded.',
    },
    funnel__deleted_before_email_verification: {
      label: 'Users deleted before email verification',
      description: 'Deleted accounts that never verified their email.',
    },
    funnel__deleted_before_form_completion: {
      label: 'Users deleted before form completion',
      description:
        'Deleted accounts that verified their email but never completed the registration form.',
    },
    funnel__deleted_while_ineligible: {
      label: 'Users deleted while ineligible for onboarding',
      description:
        'Deleted accounts that completed the registration form but were not eligible for onboarding (A1/A2 German or residence outside DE).',
    },
    funnel__deleted_before_onboarding_started: {
      label: 'Users deleted before starting onboarding',
      description:
        'Deleted accounts that were eligible for onboarding but never booked a call or started self-onboarding.',
    },
    funnel__deleted_before_onboarded: {
      label: 'Users deleted before completing onboarding',
      description:
        'Deleted accounts that were eligible for onboarding and started it, but never completed it.',
    },
  };
