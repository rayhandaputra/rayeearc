import { describe, expect, it } from 'vitest';
import { resolveMainDatabaseConfig } from '../backend/apps/config/databases';

describe('backend database config', () => {
  it('uses PRODUCTION_DATABASE_URL with SSL enabled when ENV=production', () => {
    const config = resolveMainDatabaseConfig({
      ENV: 'production',
      PRODUCTION_DATABASE_URL:
        'postgresql://testuser:testpass@db.example.com:5432/appdb?sslmode=require&channel_binding=require',
    });

    expect(config.url).toContain('sslmode=require');
    expect(config.host).toBe('db.example.com');
    expect(config.database).toBe('appdb');
    expect(config.username).toBe('testuser');
    expect(config.port).toBe(5432);
    expect(config.ssl).toBe(true);
    expect(config.dialectOptions).toEqual({
      ssl: { require: true, rejectUnauthorized: true },
    });
  });

  it('supports NODE_ENV=production with DATABASE_URL fallback', () => {
    const config = resolveMainDatabaseConfig({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:pass@prod.example.com/prod_db',
    });

    expect(config.host).toBe('prod.example.com');
    expect(config.database).toBe('prod_db');
    expect(config.ssl).toBe(true);
  });

  it('ignores PRODUCTION_DATABASE_URL in development and uses local defaults', () => {
    const config = resolveMainDatabaseConfig({
      ENV: 'development',
      PRODUCTION_DATABASE_URL:
        'postgresql://testuser:testpass@db.example.com/appdb?sslmode=require',
    });

    expect(config.url).toBeUndefined();
    expect(config.host).toBe('127.0.0.1');
    expect(config.database).toBe('rayeearc');
    expect(config.ssl).toBe(false);
    expect(config.dialectOptions).toEqual({});
  });

  it('throws a sanitized error when connection URL is malformed without leaking credentials', () => {
    const secret = 'super-secret-password';
    let caught: Error | null = null;
    try {
      resolveMainDatabaseConfig({
        ENV: 'production',
        PRODUCTION_DATABASE_URL: `not-a-valid-url-${secret}`,
      });
    } catch (err) {
      caught = err as Error;
    }

    expect(caught).not.toBeNull();
    expect(caught?.message).not.toContain(secret);
  });
});
