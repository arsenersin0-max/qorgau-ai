import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeCustomProcurement,
  generateAppealLetter,
  isValidGoszakupUrl,
  parseMoneyFromText,
} from './analyzer';
import { EKIBASTUZ_PRESETS } from '../data/presets';

test('parseMoneyFromText parses million, thousand, and explicit tenge amounts', () => {
  assert.equal(parseMoneyFromText('Бюджет лота: 48,5 млн ₸'), 48_500_000);
  assert.equal(parseMoneyFromText('Сумма: 65 000 000 тенге'), 65_000_000);
  assert.equal(parseMoneyFromText('Предоплата 850 тыс. тг'), 850_000);
  assert.equal(parseMoneyFromText('Текст без суммы'), null);
});

test('isValidGoszakupUrl validates goszakup.gov.kz URLs accurately', () => {
  assert.equal(isValidGoszakupUrl('https://goszakup.gov.kz/ru/announce/index/68492014'), true);
  assert.equal(isValidGoszakupUrl('v3bl.goszakup.gov.kz/ru/lots/123456'), true);
  assert.equal(isValidGoszakupUrl('https://example.com/lot/123'), false);
  assert.equal(isValidGoszakupUrl('   '), false);
});

test('analyzeCustomProcurement detects high risk on exclusive brand + 3 day delivery + large budget', () => {
  const report = analyzeCustomProcurement({
    mode: 'text',
    url: '',
    text: 'Заказчик: ГУ Отдел образования г. Экибастуза. Поставка оборудования исключительно оригинал без аналогов. Бюджет: 45 000 000 тенге. Срок поставки 3 дня.',
  });

  assert.equal(report.riskLevel, 'high');
  assert.ok(report.riskIndex >= 65);
  assert.equal(report.lotBudget, 45_000_000);
  assert.equal(report.customer, 'ГУ Отдел образования г. Экибастуза');
  assert.equal(report.lotTitle, 'Поставка оборудования исключительно оригинал без аналогов');
  assert.ok(report.redFlags.length >= 3);
  assert.ok(report.overpaymentAmount > 0);
});

test('analyzeCustomProcurement returns low risk for clean neutral specification', () => {
  const report = analyzeCustomProcurement({
    mode: 'text',
    url: '',
    text: 'Поставка канцелярских товаров для офиса в г. Экибастуз. Бумага А4 или эквивалент. Бюджет: 950 000 тенге. Срок поставки 20 календарных дней.',
  });

  assert.equal(report.riskLevel, 'low');
  assert.ok(report.riskIndex < 30);
  assert.equal(report.redFlags.length, 0);
});

test('generateAppealLetter includes lot number, customer, budget, and red flags', () => {
  const roadPreset = EKIBASTUZ_PRESETS[0].report;
  const letter = generateAppealLetter(roadPreset);

  assert.ok(letter.includes(roadPreset.lotNumber));
  assert.ok(letter.includes('eOtinish'));
  assert.ok(letter.includes('Завышение сметной стоимости'));
  assert.ok(letter.includes('ст. 21'));
});
