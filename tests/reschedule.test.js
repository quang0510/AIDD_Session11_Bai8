import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('đổi giờ lịch không tồn tại trả 404', async () => {
  const response = await app.api('/api/bookings/999999/reschedule', 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 404);
});

test('đổi giờ với khoảng giờ sai trả 400 và giữ nguyên dữ liệu', async () => {
  assert.equal((await app.book({date: '2099-06-01', startTime: '09:00', endTime: '10:00', title: 'Test giờ sai'})).status, 201);
  const created = (await app.listBookings()).find((item) => item.title === 'Test giờ sai');

  const sameTime = await app.api(`/api/bookings/${created.id}/reschedule`, 'PATCH', {
    startTime: '10:00',
    endTime: '10:00',
  });
  assert.equal(sameTime.status, 400);

  const reverseTime = await app.api(`/api/bookings/${created.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '10:00',
  });
  assert.equal(reverseTime.status, 400);

  const badFormat = await app.api(`/api/bookings/${created.id}/reschedule`, 'PATCH', {
    startTime: '9:00',
    endTime: '10:00',
  });
  assert.equal(badFormat.status, 400);

  const afterItem = (await app.listBookings()).find((item) => item.id === created.id);
  assert.equal(afterItem.startTime, '09:00');
  assert.equal(afterItem.endTime, '10:00');
});

test('đổi giờ lịch đã hủy trả 409 và giữ nguyên dữ liệu', async () => {
  assert.equal((await app.book({date: '2099-06-02', startTime: '09:00', endTime: '10:00', title: 'Test đã hủy'})).status, 201);
  const created = (await app.listBookings()).find((item) => item.title === 'Test đã hủy');
  assert.equal((await app.api(`/api/bookings/${created.id}/cancel`, 'PATCH')).status, 200);

  const response = await app.api(`/api/bookings/${created.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 409);

  const afterItem = (await app.listBookings()).find((item) => item.id === created.id);
  assert.equal(afterItem.status, 'cancelled');
  assert.equal(afterItem.startTime, '09:00');
  assert.equal(afterItem.endTime, '10:00');
});

test('đổi giờ lịch đã bắt đầu hoặc đã qua trả 409 và giữ nguyên dữ liệu', async () => {
  assert.equal((await app.book({date: '2020-01-01', startTime: '09:00', endTime: '10:00', title: 'Test đã qua'})).status, 201);
  const created = (await app.listBookings()).find((item) => item.title === 'Test đã qua');

  const response = await app.api(`/api/bookings/${created.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 409);

  const afterItem = (await app.listBookings()).find((item) => item.id === created.id);
  assert.equal(afterItem.startTime, '09:00');
  assert.equal(afterItem.endTime, '10:00');
});

test('đổi giờ hợp lệ ở task 2 tạm trả 501 và chưa lưu giờ mới', async () => {
  assert.equal((await app.book({date: '2099-06-03', startTime: '09:00', endTime: '10:00', title: 'Test hợp lệ 501'})).status, 201);
  const created = (await app.listBookings()).find((item) => item.title === 'Test hợp lệ 501');

  const response = await app.api(`/api/bookings/${created.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 501);

  const afterItem = (await app.listBookings()).find((item) => item.id === created.id);
  assert.equal(afterItem.startTime, '09:00');
  assert.equal(afterItem.endTime, '10:00');
});
