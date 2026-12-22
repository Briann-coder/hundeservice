const banner = document.querySelector<HTMLElement>('#cookie-banner')!;
const settings = document.querySelector<HTMLButtonElement>('#cookie-settings')!;
const statusText = document.querySelector<HTMLElement>('#cookie-status')!;
const id = banner.dataset.id ?? '';
const configured = Boolean(id);
const preview = !configured && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const lifetime = 180 * 86400;
const key = preview ? 'hs_preview' : 'hs_stats_v1';
const cookieOptions = '; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
const useGtm = id.startsWith('GTM-');
const google = window as Window & {
  dataLayer?: (IArguments | Record<string, unknown>)[];
  gtag?: typeof gtag;
  [key: `ga-disable-${string}`]: boolean;
};
let started = false;

function gtag(..._args: unknown[]) {
  (google.dataLayer ??= []).push(arguments);
}

function clearAnalytics() {
  if (started) gtag('consent', 'update', { analytics_storage: 'denied' });
  if (!useGtm) google[`ga-disable-${id}`] = true;
  const domains = ['', location.hostname, location.hostname.replace(/^www\./, '')];
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0];
    if (!/^_ga(?:_[\w-]+)?$/.test(name)) continue;
    for (const domain of new Set(domains)) {
      document.cookie = name + '=; Max-Age=0' + cookieOptions + (domain ? '; Domain=' + domain : '');
    }
  }
}

function choice() {
  return document.cookie.split('; ').find(item => item.startsWith(key + '='))?.split('=')[1];
}

function startAnalytics() {
  if (started) return;
  started = true;
  if (!useGtm) google[`ga-disable-${id}`] = false;
  google.gtag = gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  gtag('consent', 'update', { analytics_storage: 'granted' });
  gtag('js', new Date());
  const options = {
    allow_google_signals: false, allow_ad_personalization_signals: false,
    cookie_domain: 'none', cookie_expires: lifetime, cookie_update: false,
  };
  const script = document.createElement('script');
  script.async = true;
  if (useGtm) {
    gtag('set', options);
    google.dataLayer!.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
  } else {
    gtag('config', id, options);
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  }
  document.head.append(script);
}

function showSettings() {
  const saved = choice();
  statusText.hidden = !saved;
  statusText.textContent = saved === 'yes' ? 'Ihre Wahl: Statistik erlaubt. Zum Widerruf „Ablehnen“ wählen.' : 'Ihre Wahl: Statistik abgelehnt.';
  banner.hidden = false;
  document.getElementById('cookie-title')!.focus({ preventScroll: true });
}

function save(allow: boolean) {
  const previous = choice();
  document.cookie = key + '=' + (allow ? 'yes' : 'no') + '; Max-Age=' + lifetime + cookieOptions;
  banner.hidden = true;
  if (previous) settings.focus({ preventScroll: true });
  if (!configured) return;
  if (allow && previous !== 'yes' && choice() === 'yes') startAnalytics();
  if (!allow) {
    clearAnalytics();
    if (started) location.reload();
  }
}

if (configured || preview) {
  settings.hidden = false;
  document.getElementById('cookie-preview')!.hidden = !preview;
  settings.addEventListener('click', showSettings);
  document.getElementById('reject-statistics')!.addEventListener('click', () => save(false));
  document.getElementById('accept-statistics')!.addEventListener('click', () => save(true));
  const saved = choice();
  if (configured && saved === 'yes') startAnalytics();
  function checkWithdrawal() {
    if (started && choice() !== 'yes') {
      clearAnalytics();
      location.reload();
    }
  }
  window.addEventListener('pageshow', checkWithdrawal);
  window.addEventListener('focus', checkWithdrawal);
  if (!saved && !/^\/(impressum|datenschutzerklaerung)\/?$/.test(location.pathname)) banner.hidden = false;
}
