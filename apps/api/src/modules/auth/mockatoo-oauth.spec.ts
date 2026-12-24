import { mockatooEnabled, mockatooOAuth } from './mockatoo-oauth';

describe('Mockatoo OAuth configuration', () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  it('only enables Mockatoo outside production when explicitly opted in', () => {
    process.env.NODE_ENV = 'development';
    process.env.MOCKATOO_AUTH_ENABLED = 'true';
    expect(mockatooEnabled()).toBe(true);

    process.env.NODE_ENV = 'production';
    expect(mockatooEnabled()).toBe(false);
  });

  it('uses the hosted GitHub OAuth endpoints and fixed client credentials', () => {
    process.env.NODE_ENV = 'development';
    process.env.MOCKATOO_AUTH_ENABLED = 'true';
    expect(mockatooOAuth('github')).toEqual({
      clientID: 'mockatoo',
      clientSecret: 'mockatoo-secret',
      authorizationURL: 'https://app.mockatoo.globalunderdog.com/github/login/oauth/authorize',
      tokenURL: 'https://app.mockatoo.globalunderdog.com/github/login/oauth/access_token',
      userProfileURL: 'https://app.mockatoo.globalunderdog.com/github/api/v3/user',
    });
  });
});
