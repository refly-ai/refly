const MOCKATOO_ORIGIN = 'https://app.mockatoo.globalunderdog.com';

export function mockatooOAuth(provider: 'github' | 'google') {
  const enabled =
    process.env.NODE_ENV !== 'production' && process.env.MOCKATOO_AUTH_ENABLED === 'true';
  const origin = process.env.MOCKATOO_URL || MOCKATOO_ORIGIN;
  const paths =
    provider === 'github'
      ? {
          authorizationURL: '/github/login/oauth/authorize',
          tokenURL: '/github/login/oauth/access_token',
          userProfileURL: '/github/api/v3/user',
        }
      : {
          authorizationURL: '/google/o/oauth2/v2/auth',
          tokenURL: '/google/oauth2/v4/token',
          userProfileURL: '/google/oauth2/v2/userinfo',
        };

  return enabled
    ? {
        clientID: 'mockatoo',
        clientSecret: 'mockatoo-secret',
        ...Object.fromEntries(
          Object.entries(paths).map(([key, path]) => [key, new URL(path, origin).href]),
        ),
      }
    : {};
}

export function mockatooEnabled() {
  return process.env.NODE_ENV !== 'production' && process.env.MOCKATOO_AUTH_ENABLED === 'true';
}
