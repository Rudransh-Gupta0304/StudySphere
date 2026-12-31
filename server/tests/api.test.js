import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET =
  process.env.JWT_SECRET || 'test-only-ephemeral-jwt-secret-key';
process.env.JWT_EXPIRES_IN = '1d';
process.env.CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Notification } from '../src/models/Notification.js';

const app = createApp();
const hasMongoUri = Boolean(process.env.MONGO_URI);

describe('StudySphere Express API — Core Security, Validation & Routing', () => {
  it('GET /api/health returns 200 with structured response', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.ok(typeof res.body.data.database === 'string');
  });

  it('Unknown routes return 404 with consistent error schema', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('CORS allows configured CLIENT_URL origin', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    assert.equal(res.status, 200);
    assert.equal(
      res.headers['access-control-allow-origin'],
      'http://localhost:5173'
    );
  });

  it('POST /api/auth/register rejects invalid payloads with 400 validation errors', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: '123',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length >= 3);
  });

  it('POST /api/auth/login rejects missing credentials with 400', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'invalid',
      password: '',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('Protected endpoints reject requests without JWT token (401)', async () => {
    const endpoints = [
      '/api/auth/me',
      '/api/users/profile',
      '/api/subjects',
      '/api/tasks',
      '/api/events',
      '/api/notes',
      '/api/notifications',
      '/api/analytics/dashboard',
    ];

    for (const path of endpoints) {
      const res = await request(app).get(path);
      assert.equal(res.status, 401, `Expected 401 for ${path}`);
      assert.equal(res.body.success, false);
    }
  });

  it('Protected endpoints reject forged/invalid JWT tokens (401)', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/register returns 503 immediately (no 10s buffering timeout) when DB is disconnected', async () => {
    if (hasMongoUri) return;
    const res = await request(app).post('/api/auth/register').send({
      name: 'Offline Check',
      email: 'offline@studysphere.edu',
      password: 'password123',
    });
    assert.equal(res.status, 503);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /database/i);
  });

  it('POST /api/auth/logout succeeds and clears cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });
});

describe(
  'StudySphere Full MongoDB CRUD & Analytics Integration (requires MONGO_URI)',
  { skip: !hasMongoUri },
  () => {
    let tokenA;
    let tokenB;
    let userIdA;
    let userIdB;
    let subjectId;
    let taskId;
    let eventId;
    let noteId;
    const suffix = Date.now();
    const emailA = `alice.${suffix}@studysphere.edu`;
    const emailB = `bob.${suffix}@studysphere.edu`;

    before(async () => {
      await connectDB(process.env.MONGO_URI);
      assert.equal(mongoose.connection.readyState, 1);
    });

    after(async () => {
      if (mongoose.connection.readyState === 1) {
        const ids = [userIdA, userIdB].filter(Boolean);
        if (ids.length > 0) {
          await Notification.deleteMany({ user: { $in: ids } });
          await User.deleteMany({ _id: { $in: ids } });
        }
      }
      await mongoose.disconnect();
    });

    it('Connects to MongoDB Atlas studysphere database and executes users.findOne()', async () => {
      assert.equal(mongoose.connection.readyState, 1);
      assert.equal(mongoose.connection.name, 'studysphere');
      const existing = await User.findOne({ email: emailA });
      assert.equal(existing, null);
    });

    it('Registers users, stores them in MongoDB, enforces duplicate check, and logs in', async () => {
      const regA = await request(app).post('/api/auth/register').send({
        name: 'Alice Test',
        email: emailA,
        password: 'password123',
      });
      assert.equal(regA.status, 201);
      assert.equal(regA.body.data.user.password, undefined);
      tokenA = regA.body.data.token;
      userIdA = regA.body.data.user._id;

      // Verify user actually exists in MongoDB studysphere.users
      const storedUser = await User.findOne({ email: emailA });
      assert.ok(storedUser);
      assert.equal(storedUser.email, emailA);

      const dup = await request(app).post('/api/auth/register').send({
        name: 'Alice Dup',
        email: emailA,
        password: 'password123',
      });
      assert.equal(dup.status, 409);

      const regB = await request(app).post('/api/auth/register').send({
        name: 'Bob Test',
        email: emailB,
        password: 'password123',
      });
      assert.equal(regB.status, 201);
      tokenB = regB.body.data.token;
      userIdB = regB.body.data.user._id;

      const loginRes = await request(app).post('/api/auth/login').send({
        email: emailA,
        password: 'password123',
      });
      assert.equal(loginRes.status, 200);
      assert.ok(loginRes.body.data.token);

      const badLogin = await request(app).post('/api/auth/login').send({
        email: emailA,
        password: 'wrongpassword',
      });
      assert.equal(badLogin.status, 401);

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${tokenA}`);
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.data.user.email, emailA);
    });

    it('Supports password change with verification and exports user data', async () => {
      const wrongCurrent = await request(app)
        .patch('/api/auth/password')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          currentPassword: 'wrongpassword',
          newPassword: 'newpassword456',
        });
      assert.equal(wrongCurrent.status, 401);

      const changed = await request(app)
        .patch('/api/auth/password')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          currentPassword: 'password123',
          newPassword: 'newpassword456',
        });
      assert.equal(changed.status, 200);
      assert.ok(changed.body.data.token);
      tokenA = changed.body.data.token;

      const loginNew = await request(app).post('/api/auth/login').send({
        email: emailA,
        password: 'newpassword456',
      });
      assert.equal(loginNew.status, 200);

      const exported = await request(app)
        .get('/api/users/export')
        .set('Authorization', `Bearer ${tokenA}`);
      assert.equal(exported.status, 200);
      assert.equal(exported.body.data.user.email, emailA);
      assert.ok(Array.isArray(exported.body.data.subjects));
      assert.ok(Array.isArray(exported.body.data.tasks));
    });

    it('Executes full CRUD with user isolation and analytics calculation', async () => {
      const subRes = await request(app)
        .post('/api/subjects')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ code: 'CS 301', name: 'Algorithms', syllabusCompleted: 75 });
      assert.equal(subRes.status, 201);
      subjectId = subRes.body.data.subject._id;

      // User B cannot access User A's subject
      const crossSub = await request(app)
        .get(`/api/subjects/${subjectId}`)
        .set('Authorization', `Bearer ${tokenB}`);
      assert.equal(crossSub.status, 404);

      // Subject quick-progress endpoint
      const progRes = await request(app)
        .patch(`/api/subjects/${subjectId}/progress`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ syllabusCompleted: 88 });
      assert.equal(progRes.status, 200);
      assert.equal(progRes.body.data.subject.syllabusCompleted, 88);

      const taskRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          title: 'Graph Lab',
          subjectId,
          dueDate: new Date(Date.now() + 86400000).toISOString(),
          priority: 'High',
        });
      assert.equal(taskRes.status, 201);
      taskId = taskRes.body.data.task._id;

      const doneRes = await request(app)
        .patch(`/api/tasks/${taskId}/status`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ status: 'completed' });
      assert.equal(doneRes.status, 200);
      assert.equal(doneRes.body.data.task.completed, true);

      // Overdue task filter & bulk-status update
      const overdueTask = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          title: 'Overdue Reading',
          subjectId,
          dueDate: new Date(Date.now() - 86400000).toISOString(),
          priority: 'Medium',
        });
      assert.equal(overdueTask.status, 201);
      const overdueTaskId = overdueTask.body.data.task._id;

      const overdueList = await request(app)
        .get('/api/tasks?overdue=true')
        .set('Authorization', `Bearer ${tokenA}`);
      assert.equal(overdueList.status, 200);
      assert.ok(
        overdueList.body.data.tasks.some((t) => t._id === overdueTaskId)
      );

      const bulkRes = await request(app)
        .patch('/api/tasks/bulk-status')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ taskIds: [overdueTaskId], status: 'completed' });
      assert.equal(bulkRes.status, 200);
      assert.equal(bulkRes.body.data.modifiedCount, 1);

      await request(app)
        .delete(`/api/tasks/${overdueTaskId}`)
        .set('Authorization', `Bearer ${tokenA}`);

      const now = new Date();
      const later = new Date(now.getTime() + 3600000);
      const evtRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          title: 'Study Session',
          category: 'study',
          subjectId,
          startDate: now.toISOString(),
          endDate: later.toISOString(),
        });
      assert.equal(evtRes.status, 201);
      eventId = evtRes.body.data.event._id;

      const noteRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          title: 'DP Notes',
          content: 'Memoization',
          subjectId,
          tags: ['algorithms', 'dp'],
        });
      assert.equal(noteRes.status, 201);
      noteId = noteRes.body.data.note._id;

      const tagsRes = await request(app)
        .get('/api/notes/tags')
        .set('Authorization', `Bearer ${tokenA}`);
      assert.equal(tagsRes.status, 200);
      assert.ok(tagsRes.body.data.tags.some((t) => t.tag === 'algorithms'));

      const dash = await request(app)
        .get('/api/analytics/dashboard')
        .set('Authorization', `Bearer ${tokenA}`);
      assert.equal(dash.status, 200);
      assert.equal(dash.body.data.summary.completedTasks, 1);
      assert.ok(dash.body.data.summary.studyStreakDays >= 1);

      // Upcoming events & conflict detection
      const futureStart = new Date(Date.now() + 2 * 3600000);
      const futureEnd = new Date(Date.now() + 4 * 3600000);
      const overlapStart = new Date(Date.now() + 3 * 3600000);
      const overlapEnd = new Date(Date.now() + 5 * 3600000);

      const ev1 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          title: 'Future Class A',
          category: 'classes',
          startDate: futureStart.toISOString(),
          endDate: futureEnd.toISOString(),
        });
      const ev2 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          title: 'Overlapping Study B',
          category: 'study',
          startDate: overlapStart.toISOString(),
          endDate: overlapEnd.toISOString(),
        });
      assert.equal(ev1.status, 201);
      assert.equal(ev2.status, 201);

      const upcomingRes = await request(app)
        .get('/api/events/upcoming?days=7')
        .set('Authorization', `Bearer ${tokenA}`);
      assert.equal(upcomingRes.status, 200);
      assert.ok(upcomingRes.body.data.conflicts.length >= 1);

      await request(app)
        .delete(`/api/events/${ev1.body.data.event._id}`)
        .set('Authorization', `Bearer ${tokenA}`);
      await request(app)
        .delete(`/api/events/${ev2.body.data.event._id}`)
        .set('Authorization', `Bearer ${tokenA}`);

      // Cleanup
      await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${tokenA}`);
      await request(app)
        .delete(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${tokenA}`);
      await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${tokenA}`);
      await request(app)
        .delete(`/api/subjects/${subjectId}`)
        .set('Authorization', `Bearer ${tokenA}`);
    });
  }
);
