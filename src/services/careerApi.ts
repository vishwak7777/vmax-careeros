/**
 * Typed HTTP service layer for CareerOS backend proxy calls.
 * Enforces sessionStorage response caching, AbortController cancellation,
 * request timeouts, and structured error handling.
 */
import { API_ENDPOINTS, REQUEST_CONFIG } from '../constants/appConfig';
import type {
  AgentQueryRequest,
  CustomProfileInput,
  HealthResponse,
  PersonaProfile,
} from '../types/career';
import { buildCacheKey, getCachedValue, setCachedValue } from '../utils/cache';

export class CareerApiError extends Error {
  readonly status: number;

  /**
   * Creates a typed API error with HTTP status metadata.
   *
   * @param message - Safe user-facing error message.
   * @param status - HTTP status code (0 for network/timeout errors).
   */
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'CareerApiError';
    this.status = status;
  }
}

/**
 * Executes a JSON fetch request with timeout enforcement and external AbortSignal support.
 *
 * @param url - Endpoint path to request.
 * @param init - Fetch RequestInit options.
 * @param timeoutMs - Maximum milliseconds to wait before aborting.
 * @param externalSignal - Optional caller AbortSignal to cancel stale requests.
 * @returns Parsed JSON response payload.
 * @throws {CareerApiError} On HTTP error, timeout, or network failure.
 * @throws {DOMException} With name 'AbortError' when cancelled by externalSignal.
 */
async function fetchJsonWithTimeout<T>(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timerId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });

    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
    } & T;

    if (!response.ok) {
      throw new CareerApiError(
        payload.error || 'Unable to complete the request right now. Please try again.',
        response.status
      );
    }

    return payload;
  } catch (error) {
    if (error instanceof CareerApiError) {
      throw error;
    }
    if (timedOut) {
      throw new CareerApiError('Request timed out. Please try again or use Smart Demo Mode.', 408);
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }
    throw new CareerApiError(
      'Network error contacting the CareerOS server. You can switch to Smart Demo Mode in the header.',
      0
    );
  } finally {
    window.clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

/**
 * Fetches server health and whether server-side Gemini AI is configured.
 *
 * @param signal - Optional AbortSignal for component unmount cleanup.
 * @returns HealthResponse indicating server status and AI availability.
 * @throws {CareerApiError} When the health check fails or times out.
 */
export async function fetchHealthStatus(signal?: AbortSignal): Promise<HealthResponse> {
  return fetchJsonWithTimeout<HealthResponse>(
    API_ENDPOINTS.HEALTH,
    { method: 'GET' },
    REQUEST_CONFIG.HEALTH_TIMEOUT_MS,
    signal
  );
}

/**
 * Sends a student query to the server-side Gemini Co-Pilot proxy with sessionStorage caching.
 *
 * @param request - Student context and prompt payload.
 * @param signal - Optional AbortSignal to cancel stale requests when switching profiles.
 * @returns Sanitized plain-text reply from cache or the CareerOS AI agent.
 * @throws {CareerApiError} On server error, timeout, or empty reply.
 */
export async function queryCareerAgent(
  request: AgentQueryRequest,
  signal?: AbortSignal
): Promise<string> {
  const cacheKey = buildCacheKey('agent', [
    request.studentName,
    request.studentStage,
    request.studentGoal,
    request.skills.join(','),
    String(request.completedCount),
    request.prompt,
  ]);

  const cachedReply = getCachedValue<string>(cacheKey);
  if (cachedReply) {
    return cachedReply;
  }

  const data = await fetchJsonWithTimeout<{ reply?: string }>(
    API_ENDPOINTS.AGENT,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    },
    REQUEST_CONFIG.AGENT_TIMEOUT_MS,
    signal
  );

  const reply = data.reply?.trim();
  if (!reply) {
    throw new CareerApiError('The AI agent returned an empty response. Please try again.', 502);
  }

  setCachedValue(cacheKey, reply);
  return reply;
}

/**
 * Requests a personalized student profile from the server-side Gemini structured-JSON proxy
 * with sessionStorage response caching to eliminate duplicate API calls.
 *
 * @param input - Validated custom student profile details.
 * @param signal - Optional AbortSignal for modal close/unmount cancellation.
 * @returns Generated PersonaProfile tailored to the student.
 * @throws {CareerApiError} On server error, timeout, or missing profile payload.
 */
export async function generateLiveAiProfile(
  input: CustomProfileInput,
  signal?: AbortSignal
): Promise<PersonaProfile> {
  const cacheKey = buildCacheKey('profile', [
    input.name,
    input.stage,
    input.goal,
    input.hours,
    input.skills.join(','),
  ]);

  const cachedProfile = getCachedValue<PersonaProfile>(cacheKey);
  if (cachedProfile) {
    return cachedProfile;
  }

  const data = await fetchJsonWithTimeout<{ profile?: PersonaProfile }>(
    API_ENDPOINTS.GENERATE_PROFILE,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
    REQUEST_CONFIG.PROFILE_GENERATION_TIMEOUT_MS,
    signal
  );

  if (!data.profile) {
    throw new CareerApiError('Gemini returned an invalid profile payload. Please try again.', 502);
  }

  setCachedValue(cacheKey, data.profile);
  return data.profile;
}
