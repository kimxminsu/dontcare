import { describe, it, expect, beforeEach } from 'vitest';
import {
  setCookie,
  setCSRFCookie,
  setRefreshTokenCookie,
  deleteCookie,
  deleteCSRFCookie,
  deleteRefreshTokenCookie,
  getCSRFToken,
  hasCookie,
  clearAuthCookies,
  SECURE_COOKIE_OPTIONS,
  CSRF_COOKIE_OPTIONS,
} from './cookieUtils';

describe('cookieUtils', () => {
  beforeEach(() => {
    // Reset document.cookie before each test
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: '',
    });
  });

  describe('setCookie', () => {
    it('should generate basic cookie string', () => {
      const result = setCookie('test', 'value');
      expect(result).toBe('test=value; Path=/; Secure; SameSite=strict; HttpOnly');
    });

    it('should encode cookie value', () => {
      const result = setCookie('test', 'value with spaces');
      expect(result).toContain('test=value%20with%20spaces');
    });

    it('should include expires when provided', () => {
      const expires = new Date('2024-12-31T23:59:59Z');
      const result = setCookie('test', 'value', { expires });
      expect(result).toContain(`Expires=${expires.toUTCString()}`);
    });

    it('should include maxAge when provided', () => {
      const result = setCookie('test', 'value', { maxAge: 3600 });
      expect(result).toContain('Max-Age=3600');
    });

    it('should include domain when provided', () => {
      const result = setCookie('test', 'value', { domain: 'example.com' });
      expect(result).toContain('Domain=example.com');
    });

    it('should respect secure option', () => {
      const result = setCookie('test', 'value', { secure: false });
      expect(result).not.toContain('Secure');
    });

    it('should respect httpOnly option', () => {
      const result = setCookie('test', 'value', { httpOnly: false });
      expect(result).not.toContain('HttpOnly');
    });

    it('should set custom sameSite value', () => {
      const result = setCookie('test', 'value', { sameSite: 'lax' });
      expect(result).toContain('SameSite=lax');
    });
  });

  describe('setCSRFCookie', () => {
    it('should create CSRF cookie with correct options', () => {
      const result = setCSRFCookie('csrf-token-123');
      expect(result).toBe(
        'csrftoken=csrf-token-123; Max-Age=604800; Path=/; Secure; SameSite=strict'
      );
    });
  });

  describe('setRefreshTokenCookie', () => {
    it('should create refresh token cookie with httpOnly', () => {
      const result = setRefreshTokenCookie('refresh-token-123');
      expect(result).toBe(
        'refresh_token=refresh-token-123; Max-Age=2592000; Path=/; Secure; SameSite=strict; HttpOnly'
      );
    });
  });

  describe('deleteCookie', () => {
    it('should create cookie deletion string', () => {
      const result = deleteCookie('test');
      expect(result).toBe('test=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/');
    });

    it('should include domain when provided', () => {
      const result = deleteCookie('test', { domain: 'example.com' });
      expect(result).toContain('Domain=example.com');
    });

    it('should use custom path', () => {
      const result = deleteCookie('test', { path: '/admin' });
      expect(result).toContain('Path=/admin');
    });
  });

  describe('deleteCSRFCookie', () => {
    it('should create CSRF cookie deletion string', () => {
      const result = deleteCSRFCookie();
      expect(result).toBe('csrftoken=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/');
    });
  });

  describe('deleteRefreshTokenCookie', () => {
    it('should create refresh token cookie deletion string', () => {
      const result = deleteRefreshTokenCookie();
      expect(result).toBe('refresh_token=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/');
    });
  });

  describe('getCSRFToken', () => {
    it('should return null when document is undefined', () => {
      const originalDocument = global.document;
      // @ts-expect-error - Testing environment manipulation
      delete global.document;

      const result = getCSRFToken();
      expect(result).toBeNull();

      global.document = originalDocument;
    });

    it('should return CSRF token from cookie', () => {
      document.cookie = 'csrftoken=test-token; other=value';

      const result = getCSRFToken();
      expect(result).toBe('test-token');
    });

    it('should return null when CSRF token not found', () => {
      document.cookie = 'other=value; another=test';

      const result = getCSRFToken();
      expect(result).toBeNull();
    });

    it('should decode URI encoded token', () => {
      document.cookie = 'csrftoken=test%20token%20with%20spaces';

      const result = getCSRFToken();
      expect(result).toBe('test token with spaces');
    });
  });

  describe('hasCookie', () => {
    it('should return false when document is undefined', () => {
      const originalDocument = global.document;
      // @ts-expect-error - Testing environment manipulation
      delete global.document;

      const result = hasCookie('test');
      expect(result).toBe(false);

      global.document = originalDocument;
    });

    it('should return true when cookie exists', () => {
      document.cookie = 'test=value; other=another';

      const result = hasCookie('test');
      expect(result).toBe(true);
    });

    it('should return false when cookie does not exist', () => {
      document.cookie = 'other=value; another=test';

      const result = hasCookie('test');
      expect(result).toBe(false);
    });
  });

  describe('clearAuthCookies', () => {
    it('should return array of deletion strings', () => {
      const result = clearAuthCookies();
      expect(result).toEqual([
        'csrftoken=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/',
        'refresh_token=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/',
      ]);
    });
  });

  describe('cookie options constants', () => {
    it('should have correct SECURE_COOKIE_OPTIONS', () => {
      expect(SECURE_COOKIE_OPTIONS).toEqual({
        secure: true,
        sameSite: 'strict',
        httpOnly: true,
        path: '/',
      });
    });

    it('should have correct CSRF_COOKIE_OPTIONS', () => {
      expect(CSRF_COOKIE_OPTIONS).toEqual({
        secure: true,
        sameSite: 'strict',
        httpOnly: false,
        path: '/',
        maxAge: 604800, // 7 days
      });
    });
  });
});