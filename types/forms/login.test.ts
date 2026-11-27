import { loginSchema } from './login';

const errorOf = (identifier: string, password = 'driver123') =>
  loginSchema.safeParse({ identifier, password }).error?.issues[0]?.message;

describe('loginSchema', () => {
  it('accepts an email or a phone number in common formats', () => {
    for (const identifier of [
      'driver@dispatch.test',
      '+31 6 1234 5678',
      '+31612345678',
      '06-1234-5678',
    ]) {
      expect(errorOf(identifier)).toBeUndefined();
    }
  });

  it('rejects a broken email or phone', () => {
    expect(errorOf('driver@')).toBe('auth:errors.identifierInvalid');
    expect(errorOf('12ab')).toBe('auth:errors.identifierInvalid');
    expect(errorOf('1234')).toBe('auth:errors.identifierInvalid');
  });

  it('requires both fields', () => {
    expect(errorOf('   ')).toBe('auth:errors.identifierRequired');
    expect(errorOf('driver@dispatch.test', '')).toBe('auth:errors.passwordRequired');
  });
});
