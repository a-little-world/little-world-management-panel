/*
  There are two kinds of filters:
  - user filters: They filter the list of users that are shown on the admin page
      > e.g.: all learners, all people looking for a match
  - profile filter: They filter which fields from the profile should be displayed
      > e.g.: telephone, email, profile_image
*/
export const USER_FILTERS = {
  currentlySearching: {
    text: 'All searching',
    filters: ['state.searching_state:is:searching'],
  },
  authenticatedEmail: {
    text: 'Has authenticated email',
    filters: ['state.email_authenticated:is:True'],
  },
  userFormCompleted: {
    text: 'Has completed user form',
    filters: ['state.user_form_state:is:filled'],
  },
  markedLegit: {
    text: 'Was marked as legit',
    filters: ['state.user_category:is:legit'],
  },
  isVolunteer: {
    text: 'Is volunteer',
    filters: ['profile.user_type:is:volunteer'],
  },
  isLearner: {
    text: 'Is learner',
    filters: ['profile.user_type:is:learner'],
  },
  usesAvatar: {
    text: 'Uses avatar',
    filters: ['profile.image_type:is:avatar'],
  },
};

/*
 * This allowes to register admin actions
 * For 'schema' you may specify any open api schema
 * -> it will be used to generate the admin form default inputs are always to users
 * These defaults can be used to populate the schema default
 * e.g.: allowing to dynamicly change the users selected for matching
 *
 * schema per default only uses 2 users as input ( for now )
 * but the matcher may add more input params in the form
 * -> the api schema can be downlaeded at `s1.littleworld-test.com/api/schema`
 */
export const ADMIN_ACTIONS = {
  notifyConnectedUserWebsocket: {
    path: '/api/admin/user/notify_websocket/',
    text: 'Notify connected user via websocket',
    schema: (u1, u2) => {
      return {
        type: 'object',
        properties: {
          usr_hash: {
            type: 'string',
            maxLength: 255,
            default: u1?.user.uuid ?? u1?.user.hash,
          },
        },
        required: ['partner_hash', 'usr_hash'],
      };
    },
  },
  viewEmailTemplates: {
    path: '/api/admin/email/templates/',
    method: 'GET',
    text: 'View email templates and inputs',
    schema: (u1, u2) => {
      return {
        type: 'object',
        properties: {},
      };
    },
  },
  makeMatch: {
    path: '/api/admin/user/match/',
    text: 'Make match',
    schema: (u1, u2) => {
      return {
        type: 'object',
        properties: {
          user1: {
            type: 'string',
            default: u1?.user.uuid ?? u1?.user.hash,
          },
          user2: {
            type: 'string',
            default: u2?.user.uuid ?? u2?.user.hash,
          },
          lookup: {
            type: 'string',
            default: 'uuid',
          },
          force: {
            type: 'boolean',
            default: false,
          },
          send_email: {
            type: 'boolean',
            default: true,
          },
          send_message: {
            type: 'boolean',
            default: true,
          },
          send_notification: {
            type: 'boolean',
            default: true,
          },
        },
        required: ['user1', 'user2'],
      };
    },
  },
  updateMatchingScore: {
    text: 'Request Score Update',
    path: '/api/admin/user/update_score/',
    schema: (u1, u2) => {
      return {
        type: 'object',
        properties: {
          user: {
            type: 'string',
            default: u1?.user.uuid ?? u1?.user.hash,
          },
          filters: {
            type: 'array',
            default: [
              'state.searching_state:is:searching',
              'state.email_authenticated:is:True',
              'state.user_form_state:is:filled',
              'state.user_category:in:legit,undefined',
            ],
            items: {
              type: 'string',
            },
            //'state.searching_state:is:searching&state.email_authenticated:is:True&state.user_form_state:is:filled&state.user_category:in:legit,undefined',
          },
          lookup: {
            type: 'string',
            default: 'uuid',
          },
          invalidate_all_old_scores: {
            type: 'boolean',
            default: true,
          },
        },
      };
    },
  },
  unmatch: {
    text: 'Unmatch users',
    path: '/api/admin/user/unmatch/',
    schema: (u1, u2) => {
      return {
        type: 'object',
        properties: {
          user1: {
            type: 'string',
            default: u1?.user.uuid ?? u1?.user.hash,
          },
          user2: {
            type: 'string',
            default: u2?.user.uuid ?? u2?.user.hash,
          },
          lookup: {
            type: 'string',
            default: 'uuid',
          },
          delete_video_room: {
            type: 'boolean',
            default: true,
          },
          delete_dialog: {
            type: 'boolean',
            default: true,
          },
        },
      };
    },
  },
  writeRawTemplateMail: {
    path: '/api/admin/email/templates/encode/',
    text: 'Write template mail',
    transformData: data => {
      console.log('TRANSFORMING DAAT', data);
      return {
        params: data,
        template: 'raw',
      };
    },
    schema: (u1, u2) => {
      return {
        type: 'object',
        properties: {
          subject_header_text: {
            type: 'string',
            default: '',
          },
          greeting: {
            type: 'string',
            default: '',
          },
          content_start_text: {
            type: 'string',
            default: '',
          },
          content_body_text: {
            type: 'string',
            default: '',
          },
          link_box_text: {
            type: 'string',
            default: '',
          },
          button_text: {
            type: 'string',
            default: '',
          },
          button_link: {
            type: 'string',
            default: '',
          },
          below_link_text: {
            type: 'string',
            default: '',
          },
          footer_text: {
            type: 'string',
            default: '',
          },
          goodbye: {
            type: 'string',
            default: '',
          },
          goodbye_name: {
            type: 'string',
            default: '',
          },
        },
      };
    },
  },
};

export const DUMMY_USER_FILTERS = ['Learners', 'Local Only', 'Telephone Only'];

export const ADDITIONAL_USER_FIELDS = [
  'additional_interests',
  'language_level',
  'language_skill_description',
  'partner_sex',
  'partner_location',
  'conversation_medium',
];

export const USER_TAGS = [''];

/** Must match `COMMUNITY_EVENT_FREQUENCIES` in `front/apps/main_frontend/src/constants/index.ts`. */
export const COMMUNITY_EVENT_FREQUENCIES = {
  weekly: 'weekly',
  fortnightly: 'fortnightly',
  monthly: 'monthly',
  once: 'once',
};

export const LANGUAGES = {
  de: 'de',
  en: 'en',
};

export const USER_GROUPS = {
  other: 'other',
  refugee: 'refugee',
  student: 'student',
  worker: 'worker',
};

export const MATCH_STATUS = {
  proposed: 'proposed',
  confirmed: 'confirmed',
  unconfirmed: 'unconfirmed',
};

export const UNAVAILABLE = 'n/a';

// Brand color palette — used across admin panel components (not in theme tokens)
export const BLUE_10 = '#f3fbff';
export const BLUE_40 = '#0063af';
export const ORANGE_10 = '#fde5cf';
export const ORANGE_30 = '#f39224';
export const ORANGE_40 = '#db590b';
export const GREEN_10 = '#c7ebd1';
export const GREEN_40 = '#045e45';

// Sequential blue ramp for map bands (dataviz reference palette, steps 250-700): light to
// dark = fewer to more users. Starts at 250 so the lightest band still clears 2:1 on white.
export const MAP_BAND_COLORS = [
  '#84b9f3',
  '#519ced',
  '#257de0',
  '#1b64be',
  '#0e3d7e',
] as const;
// Areas with nobody in them, and the map's own background where there is no area.
export const MAP_EMPTY_AREA = '#efefef';
export const MAP_BACKGROUND = '#ffffff';

// Task status / priority / action-type display colors
export const GRAY_40 = '#6d6d6d';
export const RED_40 = '#c93333';
export const CRIMSON_40 = '#8a2a2a';
export const AMBER_40 = '#7a4a00';
export const MAROON_40 = '#4a1f1f';
export const PURPLE_40 = '#5b2c87';

// Distinct line colors for charts with many series
export const CHART_SERIES_COLORS = [
  '#1f77b4',
  '#ff7f0e',
  '#2ca02c',
  '#d62728',
  '#9467bd',
  '#8c564b',
  '#e377c2',
  '#7f7f7f',
  '#bcbd22',
  '#17becf',
  '#393b79',
  '#ad494a',
];
