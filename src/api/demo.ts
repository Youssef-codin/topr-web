import { useAuthStore } from '#/store/auth-store';
import { demoApi } from './client';
import { signInUrl } from './portl';

const DEMO_PARAM = 'demo';

/**
 * portl's sign-in page with the shared demo account filled in. The page it returns to is marked too,
 * so the visit is known to come from the demo button.
 */
export const demoUrl = () => `${signInUrl(`/dashboard?${DEMO_PARAM}=1`)}&demo=1`;

/** Removed once used, so that reloading the page does not reset the balance again. */
function removeDemoParam() {
  const url = new URL(window.location.href);
  url.searchParams.delete(DEMO_PARAM);
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
}

/** Puts the demo account's balance back when the visitor came from the demo button. */
export async function resetDemoIfAsked(): Promise<void> {
  const params = new URLSearchParams(window.location.search);
  const isSignedIn = useAuthStore.getState().status === 'signed-in';
  if (!params.has(DEMO_PARAM) || !isSignedIn) return;

  removeDemoParam();
  try {
    await demoApi.reset();
  } catch (error) {
    // The wallet still works with the old balance. Topr also refuses anyone who is not the demo account.
    console.warn('The demo balance was not reset', error);
  }
}
