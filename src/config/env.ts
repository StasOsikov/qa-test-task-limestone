import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

/** Fail fast with a readable message instead of a confusing login failure later. */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env variable ${name}. Copy .env.example to .env or set it in CI.`);
  }
  return value;
}

export const env = {
  uiBaseUrl: required('UI_BASE_URL'),
  apiBaseUrl: required('API_BASE_URL'),
  password: required('SAUCE_PASSWORD'),
  users: {
    standard: required('STANDARD_USER'),
    problem: required('PROBLEM_USER'),
  },
} as const;

export type UserRole = keyof typeof env.users;

/** One storageState file per role, written once by the setup project. */
export const authFile = (role: UserRole): string =>
  path.resolve(__dirname, `../../.auth/${role}.json`);
