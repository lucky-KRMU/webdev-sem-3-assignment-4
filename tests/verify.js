require('dotenv').config();
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { server } = require('../server');

const DATA_DIR = path.join(__dirname, '..', 'data');

async function run() {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://localhost:${port}`;

  try {
    // 1. Blocked without token
    const noTokenRes = await fetch(`${baseUrl}/api/notes`);
    assert.strictEqual(noTokenRes.status, 403);
    const noTokenBody = await noTokenRes.json();
    assert.strictEqual(noTokenBody.message, 'No token provided');

    // 2. Signup
    const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'victor',
        email: 'victor@example.com',
        password: '123456',
      }),
    });
    assert.strictEqual(signupRes.status, 201);
    const signupBody = await signupRes.json();
    assert.strictEqual(signupBody.message, 'User registered');
    assert.ok(signupBody.id);

    // 3. Login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'victor@example.com',
        password: '123456',
      }),
    });
    assert.strictEqual(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.ok(loginBody.token);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginBody.token}`,
    };

    // 4. Protected profile & RBAC admin check
    const profileRes = await fetch(`${baseUrl}/api/auth/profile`, { headers: authHeaders });
    assert.strictEqual(profileRes.status, 200);

    const adminRes = await fetch(`${baseUrl}/api/auth/admin`, { headers: authHeaders });
    assert.strictEqual(adminRes.status, 403);

    // 5. Notes CRUD
    const createRes = await fetch(`${baseUrl}/api/notes`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'My First Note',
        content: 'This is my first note of web dev -III',
      }),
    });
    assert.strictEqual(createRes.status, 201);
    const createdNote = await createRes.json();
    assert.ok(createdNote._id);

    const listRes = await fetch(`${baseUrl}/api/notes`, { headers: authHeaders });
    assert.strictEqual(listRes.status, 200);
    const notesList = await listRes.json();
    assert.strictEqual(notesList.length, 1);

    const updateRes = await fetch(`${baseUrl}/api/notes/${createdNote._id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ title: 'Updated Note' }),
    });
    assert.strictEqual(updateRes.status, 200);
    const updatedNote = await updateRes.json();
    assert.strictEqual(updatedNote.title, 'Updated Note');

    const deleteRes = await fetch(`${baseUrl}/api/notes/${createdNote._id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.strictEqual(deleteRes.status, 200);

    console.log('All verification checks passed!');
  } finally {
    server.close();
    if (fs.existsSync(DATA_DIR)) {
      fs.rmSync(DATA_DIR, { recursive: true, force: true });
    }
  }
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
