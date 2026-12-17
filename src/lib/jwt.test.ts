import { expect, test } from 'vitest';
import { decodeJwt, expiryState, JwtError, verifyHmac } from './jwt';

test('rejects a token missing the signature segment', () => {
  expect(() => decodeJwt('a.b')).toThrow(JwtError);
});

test('an expired token can still have a valid signature', async () => {
  const data = [{ alg: 'HS256' }, { exp: 100 }]
    .map(value => btoa(JSON.stringify(value)).replace(/=+$/, ''))
    .join('.');
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode('fixture'),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  const signature = btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const token = `${data}.${signature}`;
  expect(expiryState(decodeJwt(token).payload, new Date(100_000))).toBe('expired');
  expect(await verifyHmac(token, 'fixture', 'HS256')).toEqual({ status: 'valid' });
  expect(await verifyHmac(token, 'wrong', 'HS256')).toEqual({ status: 'invalid' });
});
