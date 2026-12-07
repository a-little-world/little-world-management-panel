import { useState } from 'react';

import { apiFetch } from '../api/helpers';

/** Ends the shared session and returns to the main app's login page. */
export function useLogout() {
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    if (loggingOut) {
      return;
    }
    setLoggingOut(true);
    try {
      await apiFetch('/api/user/logout/');
    } finally {
      window.location.assign('/login');
    }
  };

  return { logout, loggingOut };
}
