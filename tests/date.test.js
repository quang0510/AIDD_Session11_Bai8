import assert from 'node:assert/strict';
import {test} from 'node:test';
import {isBookingNotStarted, isValidTimeRange} from '../src/date.js';

test('isBookingNotStarted nhận biết lịch chưa bắt đầu', () => {
  const current = {date: '2026-12-28', time: '09:30'};
  assert.equal(isBookingNotStarted({date: '2026-12-29', startTime: '08:00'}, current), true);
  assert.equal(isBookingNotStarted({date: '2026-12-28', startTime: '09:31'}, current), true);
  assert.equal(isBookingNotStarted({date: '2026-12-28', startTime: '09:30'}, current), false);
  assert.equal(isBookingNotStarted({date: '2026-12-28', startTime: '09:00'}, current), false);
  assert.equal(isBookingNotStarted({date: '2026-12-27', startTime: '23:59'}, current), false);
});

test('isValidTimeRange kiểm tra định dạng HH:MM và giờ kết thúc sau giờ bắt đầu', () => {
  assert.equal(isValidTimeRange('09:00', '10:00'), true);
  assert.equal(isValidTimeRange('00:00', '23:59'), true);
  assert.equal(isValidTimeRange('10:00', '10:00'), false);
  assert.equal(isValidTimeRange('10:30', '10:00'), false);
  assert.equal(isValidTimeRange('9:00', '10:00'), false);
  assert.equal(isValidTimeRange('25:00', '26:00'), false);
  assert.equal(isValidTimeRange('09:60', '10:00'), false);
  assert.equal(isValidTimeRange('', '10:00'), false);
  assert.equal(isValidTimeRange('09:00', null), false);
});
