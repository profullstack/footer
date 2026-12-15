import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFooter, chatScript, CHAT_SCRIPT_URL } from '../src/index.js';
import TEMPLATE from '../src/template.js';

const ID = '3f2b1c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d';

test('chat is off by default', () => {
  const html = renderFooter(TEMPLATE, { site: 'example.com' });
  assert.ok(!html.includes(CHAT_SCRIPT_URL));
});

test('chat option appends the crawlproof chat.js tag with the nonce', () => {
  const html = renderFooter(TEMPLATE, { site: 'example.com', chat: ID, nonce: 'abc' });
  assert.ok(html.endsWith(`<script async src="${CHAT_SCRIPT_URL}" data-site="${ID}" nonce="abc"></script>`));
});

test('chat ignores anything that is not a project id', () => {
  assert.equal(chatScript('"><img src=x onerror=alert(1)>'), '');
  assert.equal(chatScript(false), '');
  assert.equal(chatScript(''), '');
});
