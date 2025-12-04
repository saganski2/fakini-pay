import axios, { AxiosInstance, AxiosError } from 'axios';
import type { OwnAuthRequest, OwnAuthResponse } from '@/types';

// Token storage
let cachedToken: string | null = null;
let tokenExpiresAt: number = 0;

// OWN API Configuration
const OWN_API_BASE_URL = process.env.OWN_API_BASE_URL || 'https://acquirer.own.financial';
const OWN_CLIENT_ID = process.env.OWN_CLIENT_ID || '';
const OWN_CLIENT_SECRET = process.env.OWN_CLIENT_SECRET || '';
const OWN_SCOPE = process.env.OWN_SCOPE || '';

// Create axios instance for OWN API
const ownApiClient: AxiosInstance = axios.create({
  baseURL: OWN_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

/**
 * Authenticate with OWN API using OAuth2 Client Credentials
 */
export async function authenticateOwn(): Promise<string> {
  // Check if we have a valid cached token
  if (cachedToken && Date.now() < tokenExpiresAt - 30000) {
    return cachedToken;
  }

  const authPayload: OwnAuthRequest = {
    client_id: OWN_CLIENT_ID,
    client_secret: OWN_CLIENT_SECRET,
    scope: OWN_SCOPE,
    grant_type: 'client_credentials',
  };

  try {
    const response = await ownApiClient.post<OwnAuthResponse>(
      '/agilli/v2/auth',
      authPayload
    );

    const { access_token, expires_in } = response.data;

    // Cache the token
    cachedToken = access_token;
    // expires_in is in seconds, convert to milliseconds and subtract buffer
    tokenExpiresAt = Date.now() + (expires_in * 1000);

    console.log('[OWN Auth] Token obtained successfully, expires in', expires_in, 'seconds');

    return access_token;
  } catch (error) {
    cachedToken = null;
    tokenExpiresAt = 0;

    if (error instanceof AxiosError) {
      console.error('[OWN Auth] Authentication failed:', error.response?.data || error.message);
      throw new Error(`OWN Authentication failed: ${error.response?.data?.message || error.message}`);
    }
    throw error;
  }
}

/**
 * Get authenticated axios instance for OWN API calls
 */
export async function getOwnApiClient(): Promise<AxiosInstance> {
  const token = await authenticateOwn();

  // Create a new instance with auth header
  const authenticatedClient = axios.create({
    baseURL: OWN_API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    timeout: 30000,
  });

  // Add response interceptor for token refresh
  authenticatedClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        // Token expired, clear cache and retry
        cachedToken = null;
        tokenExpiresAt = 0;
        
        // Get new token
        const newToken = await authenticateOwn();
        
        // Retry the failed request
        if (error.config) {
          error.config.headers['Authorization'] = `Bearer ${newToken}`;
          return authenticatedClient.request(error.config);
        }
      }
      return Promise.reject(error);
    }
  );

  return authenticatedClient;
}

/**
 * Clear cached token (useful for logout or forced refresh)
 */
export function clearOwnToken(): void {
  cachedToken = null;
  tokenExpiresAt = 0;
}

/**
 * Check if token is currently valid
 */
export function isOwnTokenValid(): boolean {
  return cachedToken !== null && Date.now() < tokenExpiresAt - 30000;
}

/**
 * Get token info (for debugging)
 */
export function getTokenInfo(): { hasToken: boolean; expiresIn: number } {
  return {
    hasToken: cachedToken !== null,
    expiresIn: cachedToken ? Math.max(0, Math.floor((tokenExpiresAt - Date.now()) / 1000)) : 0,
  };
}
