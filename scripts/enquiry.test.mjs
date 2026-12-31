import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEnquiry } from '../src/data/enquiry.js';

const form = {
  name:' Alex ', email:'ALEX@example.org ', topic:'New project',
  subject:'  New site ', message:'I need a new site.',
};

test('submit only validated contact fields, without client-defined status or timestamps', () => {
  assert.deepEqual(parseEnquiry({ ...form, status:'Resolved', created_at:'test' }), {
    ...form, name:'Alex', email:'alex@example.org', subject:'New site',
  });
});

test('validate required fields, address, topic and text size on the server', () => {
  for (const field of Object.keys(form)) assert.ok(parseEnquiry({ ...form, [field]:'   ' }).error);
  for (const input of [
    { subject:'a\nb' }, { email:'test@example.org?bcc=a@b.com' },
    { email:'foo..bar@example.com' }, { email:'n@-invalid.com' }, { email:'a.@example.com' },
    { topic:'Other topic' }, { name:'a'.repeat(81) }, { name: ['invalid'] },
    { message:'too short' }, { message:'a'.repeat(4001) }, { message:'text with \0 null byte' },
  ]) assert.ok(parseEnquiry({ ...form,...input }).error);
});
