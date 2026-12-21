import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { createAppleClientSecret, readAppleRevocationConfig, revokeAppleAuthorizationCode, type FetchLike } from '../../convex/lib/appleRevocation';
import {
  AppleSignInError, appleNameForSignUp, describeAppleSignInError, findAppleAccount, isAppleCredentialWatchPaused,
  isClerkParamRejection, isPrivateRelayEmail, pauseAppleCredentialWatch,
} from './appleSignIn';

const root = new URL('../../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');

void test('closing the Apple sheet is silent; failures get calm copy', () => {
  assert.equal(describeAppleSignInError({ code: 'ERR_REQUEST_CANCELED' }), 'cancelled');
  assert.match(describeAppleSignInError({ errors: [{ code: 'form_param_format_invalid', message: 'oauth_token_apple does not match one of the allowed values for parameter strategy' }] }), /isn’t available right now/);
  assert.match(describeAppleSignInError({ errors: [{ code: 'authorization_invalid' }] }), /isn’t available right now/);
  assert.match(describeAppleSignInError({ code: 'ERR_REQUEST_FAILED' }), /Apple Account in Settings/);
  assert.match(describeAppleSignInError(new Error('Network request failed')), /internet connection/);
  assert.equal(describeAppleSignInError(new AppleSignInError('Exact words.')), 'Exact words.');
  assert.match(describeAppleSignInError(new Error('???')), /could not sign you in with Apple/);
});

void test('the Apple name is forwarded only when shared', () => {
  assert.deepEqual(appleNameForSignUp({ givenName: ' Asha ', familyName: 'Rao' }), { firstName: 'Asha', lastName: 'Rao' });
  assert.deepEqual(appleNameForSignUp({ givenName: '', familyName: null }), {});
  assert.deepEqual(appleNameForSignUp(null), {});
  assert.equal(isClerkParamRejection({ errors: [{ code: 'form_param_unknown' }] }), true);
  assert.equal(isClerkParamRejection({ errors: [{ code: 'form_identifier_exists' }] }), false);
});

void test('Hide My Email relay addresses are recognised, and never kept as the masked email', () => {
  assert.equal(isPrivateRelayEmail('x7k2@privaterelay.appleid.com'), true);
  assert.equal(isPrivateRelayEmail(' X7K2@PrivateRelay.AppleID.com '), true);
  assert.equal(isPrivateRelayEmail('asha@gmail.com'), false);
  assert.equal(isPrivateRelayEmail(undefined), false);
  const profiles = read('convex/profiles.ts');
  assert.equal((profiles.match(/!isPrivateRelayEmail\(email\)/g) ?? []).length, 2, 'both places that mask the email skip relay addresses');
});

void test('finds the Apple account by Clerk provider id', () => {
  assert.equal(findAppleAccount([{ provider: 'google' }, { provider: 'apple', providerUserId: 'a1' }])?.providerUserId, 'a1');
  assert.equal(findAppleAccount([{ provider: 'oauth_apple', providerUserId: 'a2' }])?.providerUserId, 'a2');
  assert.equal(findAppleAccount([{ provider: 'google' }]), undefined);
  assert.equal(findAppleAccount(undefined), undefined);
});

void test('credential-watch pauses nest and resume once', () => {
  const a = pauseAppleCredentialWatch(); const b = pauseAppleCredentialWatch();
  assert.equal(isAppleCredentialWatchPaused(), true);
  a(); a(); assert.equal(isAppleCredentialWatchPaused(), true);
  b(); assert.equal(isAppleCredentialWatchPaused(), false);
});

async function testKey() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const pkcs8 = Buffer.from(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  return { pair, pem: `-----BEGIN PRIVATE KEY-----\n${pkcs8.toString('base64')}\n-----END PRIVATE KEY-----` };
}

void test('the client secret is a verifiable ES256 JWT for org.mahagathe.app', async () => {
  const { pair, pem } = await testKey();
  // Env values pasted with literal \n must still parse.
  const config = readAppleRevocationConfig({ APPLE_TEAM_ID: '24HR249HB4', APPLE_SIGN_IN_KEY_ID: 'KEY1234567', APPLE_SIGN_IN_PRIVATE_KEY: pem.replace(/\n/g, '\\n') });
  assert.ok(config);
  assert.equal(config.clientId, 'org.mahagathe.app');
  const jwt = await createAppleClientSecret(config, 1_800_000_000);
  const [h, p, s] = jwt.split('.');
  const decode = (part: string) => JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as unknown;
  assert.deepEqual(decode(h), { alg: 'ES256', kid: 'KEY1234567', typ: 'JWT' });
  assert.deepEqual(decode(p), { iss: '24HR249HB4', iat: 1_800_000_000, exp: 1_800_000_300, aud: 'https://appleid.apple.com', sub: 'org.mahagathe.app' });
  assert.equal(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pair.publicKey, Buffer.from(s, 'base64url'), new TextEncoder().encode(`${h}.${p}`)), true);
});

void test('revocation is skipped without a key and never calls Apple', async () => {
  assert.equal(readAppleRevocationConfig({ APPLE_TEAM_ID: '24HR249HB4' }), null);
  const result = await revokeAppleAuthorizationCode({ config: null, authorizationCode: 'code', fetchImpl: () => assert.fail('must not call Apple') });
  assert.deepEqual(result, { status: 'not_configured' });
});

void test('exchanges the authorization code, then revokes the refresh token', async () => {
  const { pem } = await testKey();
  const calls: { url: string; body: URLSearchParams }[] = [];
  const fetchImpl: FetchLike = (url, init) => {
    calls.push({ url, body: new URLSearchParams(init.body) });
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(url.endsWith('/auth/token') ? { refresh_token: 'r1', access_token: 'a1' } : {}) });
  };
  const result = await revokeAppleAuthorizationCode({ config: { teamId: '24HR249HB4', keyId: 'K', clientId: 'org.mahagathe.app', privateKey: pem }, authorizationCode: 'c1', fetchImpl });
  assert.deepEqual(result, { status: 'revoked' });
  assert.equal(calls[0].url, 'https://appleid.apple.com/auth/token');
  assert.equal(calls[0].body.get('code'), 'c1');
  assert.equal(calls[1].url, 'https://appleid.apple.com/auth/revoke');
  assert.equal(calls[1].body.get('token'), 'r1');
  assert.equal(calls[1].body.get('token_type_hint'), 'refresh_token');
  assert.equal(calls[1].body.get('client_id'), 'org.mahagathe.app');
});

void test('a rejected code is reported, not thrown', async () => {
  const { pem } = await testKey();
  const result = await revokeAppleAuthorizationCode({
    config: { teamId: 'T', keyId: 'K', clientId: 'org.mahagathe.app', privateKey: pem }, authorizationCode: 'expired',
    fetchImpl: () => Promise.resolve({ ok: false, status: 400, json: () => Promise.resolve({ error: 'invalid_grant' }) }),
  });
  assert.deepEqual(result, { status: 'failed', reason: 'token_exchange_invalid_grant' });
});

void test('iOS config turns Apple on without touching Android', () => {
  const { expo } = JSON.parse(read('app.json')) as { expo: { ios: Record<string, unknown>; android: Record<string, unknown>; plugins: unknown[] } };
  assert.equal(expo.ios.bundleIdentifier, 'org.mahagathe.app');
  assert.equal(expo.ios.usesAppleSignIn, true);
  assert.equal(expo.ios.supportsTablet, false);
  assert.deepEqual(expo.ios.infoPlist, { ITSAppUsesNonExemptEncryption: false });
  assert.ok(expo.plugins.includes('expo-apple-authentication'));
  assert.equal(expo.android.package, 'org.mahagathe.app');
});

void test('Apple is iOS-only and native, in sign-in, deletion and giving', () => {
  assert.match(read('src/data/appleNative.ts'), /appleSignInAvailable = async \(\): Promise<boolean> => false/);
  assert.match(read('src/data/appleNative.ios.ts'), /expo-apple-authentication/);
  assert.match(read('src/features/signin/SignInSheet.tsx'), /apple \? \['apple', 'google'\] : \['google'\]/);
  assert.match(read('src/providers/LiveSessionProvider.tsx'), /strategy: 'oauth_token_apple'/);
  assert.match(read('src/data/hooks.live.ts'), /revokeSignInWithApple[\s\S]*await remove\(\{\}\)/, 'Apple is revoked before any data is deleted');
  assert.match(read('src/data/v17/sangha.ts'), /Platform\.OS === 'ios'\) await Linking\.openURL\(url\)/, 'iOS gives in Safari');
});
