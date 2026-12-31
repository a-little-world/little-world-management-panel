import useSWR from 'swr';

import {
  OPEN_CHAT_CONFIGURATION_ENDPOINT,
  fetchOpenChatConfiguration,
  resolveOpenChatBrowserHost,
} from '../api/openChat';

async function fetchOpenChatConfigurationOrDefault() {
  try {
    return await fetchOpenChatConfiguration();
  } catch {
    return null;
  }
}

/** Browser/iframe origin for Open Chat pages embedded in the management panel. */
export function useOpenChatBrowserOrigin(): string | null {
  const { data: configuration } = useSWR(
    OPEN_CHAT_CONFIGURATION_ENDPOINT,
    fetchOpenChatConfigurationOrDefault,
  );
  return resolveOpenChatBrowserHost(configuration);
}
