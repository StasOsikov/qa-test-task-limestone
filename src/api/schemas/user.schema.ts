import type { JSONSchemaType } from 'ajv';
import type { User } from '../types';

const text = { type: 'string', minLength: 1 } as const;

/**
 * JSONSchemaType<User> ties the schema to the TS type: if one changes without the
 * other, the project stops compiling.
 * additionalProperties is false at the top level only - a new top-level field is a
 * contract change we want to hear about; nested objects are kept open on purpose.
 */
export const userSchema: JSONSchemaType<User> = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'name', 'username', 'email', 'address', 'phone', 'website', 'company'],
  properties: {
    id: { type: 'integer', minimum: 1 },
    name: text,
    username: text,
    email: { type: 'string', format: 'email' },
    address: {
      type: 'object',
      required: ['street', 'suite', 'city', 'zipcode', 'geo'],
      properties: {
        street: text,
        suite: text,
        city: text,
        zipcode: text,
        geo: {
          type: 'object',
          required: ['lat', 'lng'],
          properties: { lat: text, lng: text },
        },
      },
    },
    phone: text,
    website: text,
    company: {
      type: 'object',
      required: ['name', 'catchPhrase', 'bs'],
      properties: { name: text, catchPhrase: text, bs: text },
    },
  },
};
