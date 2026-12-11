const URL_TAIL = /(https?:\/\/[^\s?#"'<>]+)[?#][^\s"'<>]*/gi;
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const TOKEN = /[A-Za-z0-9_-]{32,}/g;
const QUOTED_VALUE = /"[^"\n]{2,}"|'[^'\n]{2,}'/g;
const SAFE_ERROR_NAME = /^[A-Za-z][A-Za-z0-9_$.]{0,63}$/;
const SAFE_TAG_KEYS = new Set(['durable_object.retryable', 'durable_object.overloaded', 'durable_object.attempts']);
const MAX_TAG_VALUE_LENGTH = 64;
const MAX_SCRUBBED_LENGTH = 200;

export const scrubText = text => text
  .replace(URL_TAIL, '$1')
  .replace(QUOTED_VALUE, '[value]')
  .replace(EMAIL, '[email]')
  .replace(TOKEN, '[token]')
  .slice(0, MAX_SCRUBBED_LENGTH);
const baseName = path => path.slice(path.lastIndexOf('/') + 1);

export function beforeSend(event) {
  if (event.request) {
    let url;
    try { const parsed = new URL(event.request.url); url = parsed.origin + parsed.pathname.replace(TOKEN, '[token]'); } catch { url = undefined; }
    event.request = { method: event.request.method, url };
  }
  delete event.user;
  delete event.breadcrumbs;
  delete event.extra;
  if (event.tags) {
    for (const [key, value] of Object.entries(event.tags)) {
      if (!SAFE_TAG_KEYS.has(key)) { delete event.tags[key]; continue; }
      if (typeof value === 'string') {
        const scrubbed = scrubText(value);
        if (!scrubbed || scrubbed.length > MAX_TAG_VALUE_LENGTH) delete event.tags[key]; else event.tags[key] = scrubbed;
      } else if (typeof value === 'number') {
        if (!Number.isFinite(value) || String(value).length > MAX_TAG_VALUE_LENGTH) delete event.tags[key];
      } else if (typeof value !== 'boolean') delete event.tags[key];
    }
  }
  if (event.contexts) delete event.contexts.culture;
  if (event.transaction) event.transaction = scrubText(event.transaction);
  if (event.message) event.message = scrubText(event.message);
  for (const exception of event.exception?.values ?? []) {
    exception.type = SAFE_ERROR_NAME.test(String(exception.type ?? '')) ? exception.type : 'Error';
    if (exception.value) exception.value = scrubText(exception.value);
    for (const frame of exception.stacktrace?.frames ?? []) {
      if (frame.filename) frame.filename = baseName(frame.filename);
      if (frame.abs_path) frame.abs_path = baseName(frame.abs_path);
    }
  }
  return event;
}

export function sentryOptions(env) {
  return {
    dsn: env.SENTRY_DSN || undefined,
    environment: env.SENTRY_ENVIRONMENT || 'production',
    // SDK 11 replaced sendDefaultPii with dataCollection, which collects everything by default.
    dataCollection: {
      userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false,
      databaseQueryData: false, stackFrameVariables: false, queues: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
    },
    tracesSampleRate: 0,
    beforeSend,
    beforeBreadcrumb: () => null,
  };
}
