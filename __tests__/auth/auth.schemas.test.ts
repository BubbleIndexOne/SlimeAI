// __tests__/auth/auth.schemas.test.ts
// Zod contract tests — verify our schemas match the OpenAPI spec shapes.

import {
  SignUpSchema,
  LoginSchema,
  AuthTokensResponseSchema,
  UserProfileResponseSchema,
  ErrorResponseSchema,
} from '../../src/features/auth/schemas/auth.schemas';

describe('Auth Zod Schemas — OpenAPI contract verification', () => {
  describe('SignUpSchema', () => {
    it('accepts valid payload', () => {
      const result = SignUpSchema.safeParse({
        email: 'agent.user@example.com',
        password: 'SecurePassword123!',
        first_name: 'John',
      });
      expect(result.success).toBe(true);
    });

    it('rejects short password', () => {
      const result = SignUpSchema.safeParse({
        email: 'x@y.com',
        password: 'short',
        first_name: 'A',
      });
      expect(result.success).toBe(false);
    });

    it('rejects invalid email', () => {
      const result = SignUpSchema.safeParse({
        email: 'not-an-email',
        password: 'SecurePassword123!',
        first_name: 'A',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('LoginSchema', () => {
    it('accepts valid credentials', () => {
      const result = LoginSchema.safeParse({ email: 'a@b.com', password: 'pass' });
      expect(result.success).toBe(true);
    });

    it('rejects empty password', () => {
      const result = LoginSchema.safeParse({ email: 'a@b.com', password: '' });
      expect(result.success).toBe(false);
    });
  });

  describe('AuthTokensResponseSchema', () => {
    it('parses tokens correctly', () => {
      const result = AuthTokensResponseSchema.safeParse({
        accessToken: 'eyJhbGc...',
        refreshToken: 'v1.eyJpZ...',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.accessToken).toBe('eyJhbGc...');
      }
    });
  });

  describe('UserProfileResponseSchema', () => {
    it('accepts full profile', () => {
      const result = UserProfileResponseSchema.safeParse({
        id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        email: 'a@b.com',
        first_name: 'John',
        middle_name: null,
        last_name: 'Doe',
        display_name: null,
      });
      expect(result.success).toBe(true);
    });

    it('rejects missing id', () => {
      const result = UserProfileResponseSchema.safeParse({
        email: 'a@b.com',
        first_name: 'John',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('ErrorResponseSchema', () => {
    it('accepts string message', () => {
      const r = ErrorResponseSchema.safeParse({ statusCode: 400, message: 'Bad request' });
      expect(r.success).toBe(true);
    });

    it('accepts array of messages', () => {
      const r = ErrorResponseSchema.safeParse({
        statusCode: 400,
        message: ['email must be valid', 'password too short'],
      });
      expect(r.success).toBe(true);
    });
  });
});
