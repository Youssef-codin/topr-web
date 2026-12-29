import { useAuthStore } from '#/store/auth-store';

/** portl owns sign-in, sign-up and sign-out. It sits on the same origin as the API. */
function portlUrl(path: string): URL {
  return new URL(path, import.meta.env.VITE_API_URL);
}

function accountPage(page: 'sign-in' | 'sign-up' | 'sign-out', returnPath: string): string {
  const url = portlUrl(`/account/${page}`);
  const returnTo = new URL(returnPath, window.location.origin);
  url.searchParams.set('product', 'topr');
  url.searchParams.set('return_to', returnTo.href);
  return url.href;
}

export const signInUrl = (returnPath = '/dashboard') => accountPage('sign-in', returnPath);
export const signUpUrl = (returnPath = '/dashboard') => accountPage('sign-up', returnPath);
/** portl's sign-in page with the shared demo account filled in. */
export const demoUrl = () => `${signInUrl()}&demo=1`;
export const signOutUrl = () => accountPage('sign-out', '/');

/** Trades portl's session cookie for an access token. Null means nobody is signed in. */
async function fetchAccessToken(): Promise<string | null> {
  const response = await fetch(portlUrl('/auth/token'), { credentials: 'include' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`portl answered ${response.status}`);
  const body: { token: string } = await response.json();
  return body.token;
}

async function loadSession(): Promise<string | null> {
  const session = useAuthStore.getState();
  try {
    const token = await fetchAccessToken();
    if (token) session.signedIn(token);
    else session.signedOut();
    return token;
  } catch {
    session.unavailable();
    return null;
  }
}

let loading: Promise<string | null> | null = null;

/** Gets a new access token. Callers at the same time share one request: portl allows few a minute. */
export function refreshSession(): Promise<string | null> {
  if (!loading) {
    loading = loadSession().finally(() => {
      loading = null;
    });
  }
  return loading;
}
