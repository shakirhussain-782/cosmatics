'use client';

import { useEffect, useState } from 'react';

// Logout button, shown only for a signed-in admin session. Signed-out
// visitors browsing the public shop never see it.
export default function LogoutButton() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch('/api/auth/me');
        const data = response.ok ? await response.json().catch(() => null) : null;
        if (!cancelled) {
          setIsSignedIn(Boolean(data?.user));
        }
      } catch {
        if (!cancelled) {
          setIsSignedIn(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore failures and continue to the redirect below
    }
    // Admins return to the hidden admin sign-in, everyone else to the shop home
    window.location.assign(window.location.pathname.startsWith('/admin') ? '/admin/login' : '/');
  };

  if (!isSignedIn) {
    return null;
  }

  return <button type="button" onClick={handleLogout} className="px-4 py-2 border border-pink-600 text-pink-600 rounded-lg text-sm font-medium hover:bg-pink-50 transition-colors">Logout</button>;
}
