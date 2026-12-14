import test from 'node:test';
import assert from 'node:assert/strict';
import { stripTypeScriptTypes } from 'node:module';
import fs from 'node:fs';

const load = async (path) => import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(fs.readFileSync(path, 'utf8'))).toString('base64')}`);
const seasonal = await load('src/lib/seasonal.ts');
const password = await load('src/lib/designer-password.ts');

test('decoração de Natal aparece de 1º de dezembro a 6 de janeiro (horário de Brasília)', () => {
  assert.equal(seasonal.isChristmasSeason(new Date('2026-11-30T12:00:00-03:00')), false);
  assert.equal(seasonal.isChristmasSeason(new Date('2026-12-01T00:00:00-03:00')), true);
  assert.equal(seasonal.isChristmasSeason(new Date('2026-12-14T09:00:00-03:00')), true);
  assert.equal(seasonal.isChristmasSeason(new Date('2026-12-31T23:59:00-03:00')), true);
  assert.equal(seasonal.isChristmasSeason(new Date('2027-01-06T23:00:00-03:00')), true);
  assert.equal(seasonal.isChristmasSeason(new Date('2027-01-07T00:00:00-03:00')), false);
  // 30/nov 22h em Brasília já é 1º/dez em UTC: ainda não é Natal na loja.
  assert.equal(seasonal.isChristmasSeason(new Date('2026-12-01T01:00:00Z')), false);
  assert.equal(seasonal.isChristmasSeason(new Date('2026-10-15T12:00:00-03:00')), false);
});

test('senha gerada para projetista é legível e válida', () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const value = password.generateDesignerPassword();
    assert.equal(value.length, 10);
    assert.match(value, /^[a-zA-Z2-9]+$/);
    assert.doesNotMatch(value, /[0O1lI]/);
    assert.match(value, /[A-Z]/);
    assert.match(value, /[a-z]/);
    assert.match(value, /[2-9]/);
    assert.equal(password.isValidDesignerPassword(value), true);
    seen.add(value);
  }
  assert.ok(seen.size > 195);
  assert.equal(password.isValidDesignerPassword('12345'), false);
  assert.equal(password.isValidDesignerPassword(' abcdef'), false);
});
