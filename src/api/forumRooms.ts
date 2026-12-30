import { apiFetch } from './helpers';

export type ForumAccessMode = 'open' | 'audience' | 'restricted';

export interface ForumAllowedUser {
  uuid: string;
  email: string;
  first_name: string;
  second_name: string;
}

export interface ForumRoom {
  uuid: string;
  key: string;
  event_group_id: string | null;
  title: string;
  description: string;
  access_mode: ForumAccessMode;
  audience_filter: string;
  is_active: boolean;
  allowed_user_uuids: string[];
  allowed_users: ForumAllowedUser[];
  thread_count: number;
  reply_count: number;
  created_at: string;
  updated_at: string;
}

export interface ForumRoomPayload {
  title: string;
  description: string;
  event_group_id: string | null;
  key?: string;
  access_mode: ForumAccessMode;
  audience_filter: string;
  is_active: boolean;
  allowed_user_uuids: string[];
}

export interface ForumUserSearchResult {
  uuid: string;
  id: number;
  email: string;
  first_name: string;
  second_name: string;
}

export const ADMIN_FORUM_ROOMS_ENDPOINT = '/api/admin/forum/rooms/';
export const ADMIN_FORUM_USERS_ENDPOINT = '/api/admin/forum/users/';

export const fetchForumRooms = () =>
  apiFetch<ForumRoom[]>(ADMIN_FORUM_ROOMS_ENDPOINT, { method: 'GET' });

export const createForumRoom = (payload: ForumRoomPayload) =>
  apiFetch<ForumRoom>(ADMIN_FORUM_ROOMS_ENDPOINT, {
    method: 'POST',
    body: payload,
  });

export const updateForumRoom = (uuid: string, payload: ForumRoomPayload) =>
  apiFetch<ForumRoom>(`${ADMIN_FORUM_ROOMS_ENDPOINT}${uuid}/`, {
    method: 'PATCH',
    body: payload,
  });

export const searchForumUsers = (query: string) =>
  apiFetch<ForumUserSearchResult[]>(
    `${ADMIN_FORUM_USERS_ENDPOINT}?q=${encodeURIComponent(query)}`,
    { method: 'GET' },
  );
