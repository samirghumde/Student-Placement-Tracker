import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import User from '../src/models/User.js';
import Application from '../src/models/Application.js';

const TEST_MONGO_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/placetrack_test';

let server;
let baseUrl;

const api = async (path, { method = 'GET', body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

describe('PlaceTrack REST API Integration Tests', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test_jwt_secret_key_for_automated_tests_12345';
    await connectDB(TEST_MONGO_URI);

    const app = createApp();
    server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Application.deleteMany({});
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  });

  it('GET /api/health returns ok and connected database status', async () => {
    const res = await api('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.equal(res.data.database, 'connected');
  });

  it('registers, prevents duplicate email, logs in, and fetches/updates profile', async () => {
    const regRes = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Samir Test',
        email: 'samir@example.com',
        password: 'Password@123',
        college: 'Test Institute',
        branch: 'CSE',
        graduationYear: 2027,
      },
    });
    assert.equal(regRes.status, 201);
    assert.ok(regRes.data.data.token);
    assert.equal(regRes.data.data.user.email, 'samir@example.com');
    assert.equal(regRes.data.data.user.password, undefined);

    const dupRes = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Duplicate',
        email: 'samir@example.com',
        password: 'Password@123',
      },
    });
    assert.equal(dupRes.status, 409);

    const badLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'samir@example.com', password: 'WrongPassword' },
    });
    assert.equal(badLogin.status, 401);

    const loginRes = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'samir@example.com', password: 'Password@123' },
    });
    assert.equal(loginRes.status, 200);
    const token = loginRes.data.data.token;

    const meRes = await api('/api/auth/me', { token });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.data.data.user.name, 'Samir Test');

    const patchRes = await api('/api/auth/me', {
      method: 'PATCH',
      token,
      body: { branch: 'Computer Science & Engineering', graduationYear: 2026 },
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.data.data.user.graduationYear, 2026);
  });

  it('rejects unauthenticated access to applications routes', async () => {
    const res = await api('/api/applications');
    assert.equal(res.status, 401);
  });

  it('performs full CRUD, status history tracking, validation, and user isolation', async () => {
    const user1 = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'User One', email: 'u1@example.com', password: 'Password@123' },
    });
    const user2 = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'User Two', email: 'u2@example.com', password: 'Password@123' },
    });
    const t1 = user1.data.data.token;
    const t2 = user2.data.data.token;

    // Validation error on missing company/role
    const invalidCreate = await api('/api/applications', {
      method: 'POST',
      token: t1,
      body: { company: '', role: '' },
    });
    assert.equal(invalidCreate.status, 400);

    // Invalid MongoDB ID returns 400
    const badId = await api('/api/applications/not-a-valid-id', { token: t1 });
    assert.equal(badId.status, 400);

    // Create application
    const createRes = await api('/api/applications', {
      method: 'POST',
      token: t1,
      body: {
        company: 'Frigga Cloud',
        role: 'Software Developer Intern',
        status: 'Applied',
        jobType: 'Internship',
        workMode: 'Remote',
        packageLpa: 6,
        applicationDate: '2026-12-10',
        interviewDate: new Date(Date.now() + 2 * 86400000).toISOString(),
        notes: 'MERN challenge',
      },
    });
    assert.equal(createRes.status, 201);
    const appId = createRes.data.data.application.id;
    assert.equal(createRes.data.data.application.statusHistory.length, 1);

    // User 2 cannot read, update, or delete User 1's application
    const otherGet = await api(`/api/applications/${appId}`, { token: t2 });
    assert.equal(otherGet.status, 404);
    const otherDel = await api(`/api/applications/${appId}`, {
      method: 'DELETE',
      token: t2,
    });
    assert.equal(otherDel.status, 404);

    // Quick status update appends status history
    const statusRes = await api(`/api/applications/${appId}/status`, {
      method: 'PATCH',
      token: t1,
      body: { status: 'Technical Interview', note: 'Passed OA' },
    });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.data.data.application.status, 'Technical Interview');
    assert.equal(statusRes.data.data.application.statusHistory.length, 2);

    // Full update
    const updateRes = await api(`/api/applications/${appId}`, {
      method: 'PUT',
      token: t1,
      body: { role: 'Full Stack Intern', status: 'Selected' },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.data.application.role, 'Full Stack Intern');
    assert.equal(updateRes.data.data.application.status, 'Selected');
    assert.equal(updateRes.data.data.application.statusHistory.length, 3);

    // Delete
    const delRes = await api(`/api/applications/${appId}`, {
      method: 'DELETE',
      token: t1,
    });
    assert.equal(delRes.status, 200);

    const getAfterDel = await api(`/api/applications/${appId}`, { token: t1 });
    assert.equal(getAfterDel.status, 404);
  });

  it('filters, searches safely (regex chars), and computes dashboard stats', async () => {
    const user = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Stats User', email: 'stats@example.com', password: 'Password@123' },
    });
    const token = user.data.data.token;
    const futureDate = new Date(Date.now() + 3 * 86400000).toISOString();

    const payloads = [
      {
        company: 'Alpha Corp (India)',
        role: 'Backend Intern',
        status: 'Technical Interview',
        workMode: 'Remote',
        applicationDate: '2026-12-01',
        interviewDate: futureDate,
      },
      {
        company: 'Beta Labs',
        role: 'Frontend Engineer',
        status: 'Selected',
        workMode: 'Hybrid',
        applicationDate: '2026-12-02',
      },
      {
        company: 'Gamma Systems',
        role: 'SDE 1',
        status: 'Rejected',
        workMode: 'On-site',
        applicationDate: '2026-12-03',
      },
      {
        company: 'Delta Cloud',
        role: 'Full Stack Intern',
        status: 'Online Assessment',
        workMode: 'Remote',
        applicationDate: '2026-12-04',
        interviewDate: futureDate,
      },
    ];

    for (const p of payloads) {
      const r = await api('/api/applications', { method: 'POST', token, body: p });
      assert.equal(r.status, 201);
    }

    // Regex-special search characters must not crash MongoDB
    const searchRes = await api(
      `/api/applications?search=${encodeURIComponent('(India)')}`,
      { token }
    );
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.data.applications.length, 1);
    assert.equal(searchRes.data.data.applications[0].company, 'Alpha Corp (India)');

    // Filter by status & workMode
    const filterRes = await api(
      '/api/applications?status=Online%20Assessment&workMode=Remote',
      { token }
    );
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.data.data.applications.length, 1);

    // Dashboard stats
    const statsRes = await api('/api/applications/stats', { token });
    assert.equal(statsRes.status, 200);
    const s = statsRes.data.data;
    assert.equal(s.total, 4);
    assert.equal(s.selected, 1);
    assert.equal(s.rejected, 1);
    assert.equal(s.active, 2);
    assert.equal(s.upcomingInterviewsCount, 2);
    assert.equal(s.conversionRate, 25);
    assert.equal(s.statusCounts['Technical Interview'], 1);
    assert.equal(s.statusCounts['Online Assessment'], 1);
  });

  it('rejects invalid JWT tokens with 401', async () => {
    const res = await api('/api/applications', { token: 'invalid.jwt.token' });
    assert.equal(res.status, 401);
    assert.equal(res.data.success, false);
  });

  it('rejects disallowed CORS origins with 403', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    const data = await res.json();
    assert.equal(res.status, 403);
    assert.equal(data.success, false);
  });

  it('returns 400 on malformed JSON body', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email": "broken@example.com",',
    });
    const data = await res.json();
    assert.equal(res.status, 400);
    assert.equal(data.success, false);
  });

  it('rejects coerced non-string/boolean/array payloads and oversized search queries with 400', async () => {
    const user = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Edge User', email: 'edge@example.com', password: 'Password@123' },
    });
    const token = user.data.data.token;

    const badPayloads = [
      { company: { name: 'Obj' }, role: 'Intern', applicationDate: '2026-12-01' },
      { company: 'Acme', role: 'Intern', packageLpa: true, applicationDate: '2026-12-01' },
      { company: 'Acme', role: 'Intern', packageLpa: [6], applicationDate: '2026-12-01' },
      { company: 'Acme', role: 'Intern', applicationDate: ['2026-12-01'] },
    ];

    for (const body of badPayloads) {
      const res = await api('/api/applications', { method: 'POST', token, body });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
    }

    const longSearch = 'a'.repeat(101);
    const searchRes = await api(`/api/applications?search=${longSearch}`, { token });
    assert.equal(searchRes.status, 400);
    assert.equal(searchRes.data.success, false);
  });
});
