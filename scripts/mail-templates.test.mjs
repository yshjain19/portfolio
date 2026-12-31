import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMail } from '../api/mail-templates.mjs';

const example = {
  id: '5aa4222e-48f7-4d66-8857-d740f6429a2b',
  created_at: '2026-12-31T21:17:00Z',
  name: 'Sal & Noor',
  email: 'sal+co@example.org',
  topic: 'New project',
  subject: 'App & API? #1',
  message: 'Can we build this?\nमदद चाहिए',
};

test('owner receives every detail, local time, usable reply and admin links', () => {
  const { text, html, subject } = buildMail(example, 'owner');
  for (const key of ['name', 'email', 'topic', 'subject', 'message', 'id']) {
    assert.ok(text.includes(example[key]));
  }
  assert.match(subject, /YJ-5AA4222E/);
  assert.match(html, /Sal &amp; Noor/);
  assert.match(html, /Can we build this\?<br>मदद चाहिए/);
  assert.match(html, /1 Jan 2027.*2:47.*IST/);
  assert.match(html, /href="mailto:sal%2Bco@example.org\?subject=Re%3A%20App%20%26%20API%3F%20%231"/);
  assert.ok(html.includes('href="https://yashjain.urbackend.in/admin/"'));
});

test('visitor receives only the receipt, reference and Yash’s own links', () => {
  const visitor = buildMail(example, 'visitor');
  const altered = {
    ...example, name: 'https://example.org', subject: 'evil', email: 'fake@example.org',
    topic: 'Other', message: 'Click <a href="https://example.org/">here</a>.',
  };
  assert.deepEqual(buildMail(altered, 'visitor'), visitor);
  for (const part of [visitor.text, visitor.html]) {
    assert.ok(part.includes('YJ-5AA4222E'));
    assert.ok(part.includes('yshjain19@gmail.com'));
    assert.ok(part.includes('https://yashjain.urbackend.in/'));
    assert.ok(!part.includes('/admin/'));
  }
});

test('HTML cannot be injected by submitting links or markup', () => {
  const hostile = '<img src="x" onerror="alert()"> & <a href="https://bad.example">x</a>';
  const { html, text, subject } = buildMail({
    ...example, subject: hostile, name: hostile, message: hostile,
  }, 'owner');
  assert.ok(text.includes(hostile));
  assert.ok(!html.includes('<img'));
  assert.equal(html.match(/<a href=/g).length, 2);
  assert.ok(html.includes('&lt;img src=&quot;x&quot;'));
  assert.ok(!subject.includes(hostile));
});

test('reject an unexpected recipient role or invalid reference', () => {
  assert.throws(() => buildMail(example, 'unknown'));
  assert.throws(() => buildMail({ ...example, id: 'untrusted' }, 'visitor'));
});
