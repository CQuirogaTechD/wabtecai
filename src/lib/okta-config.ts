/**
 * Okta Configuration
 * 
 * This module reads Okta settings from environment variables.
 * Required env vars: VITE_OKTA_ISSUER, VITE_OKTA_CLIENT_ID
 * Optional: VITE_OKTA_SCOPES (defaults to "openid profile email")
 */

export interface OktaConfig {
  issuer: string;
  clientId: string;
  redirectUri: string;
  scopes: string[];
}

export function getOktaConfig(): OktaConfig | null {
  const issuer = import.meta.env.VITE_OKTA_ISSUER;
  const clientId = import.meta.env.VITE_OKTA_CLIENT_ID;
  const scopesEnv = import.meta.env.VITE_OKTA_SCOPES;

  // Return null if required config is missing
  if (!issuer || !clientId) {
    return null;
  }

  // Parse scopes or use defaults
  const scopes = scopesEnv 
    ? scopesEnv.split(' ').filter(Boolean)
    : ['openid', 'profile', 'email'];

  return {
    issuer,
    clientId,
    redirectUri: `${window.location.origin}/login/callback`,
    scopes,
  };
}

export function isOktaConfigured(): boolean {
  return getOktaConfig() !== null;
}
