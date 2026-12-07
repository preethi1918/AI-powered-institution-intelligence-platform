import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSeedDataset,
  loadDemoDataset,
  saveDemoDataset,
  clearDemoDataset,
  buildDemoContextHeaders,
  DEMO_STATE_STORAGE_KEY,
} from '../src/services/dataService.ts';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
  return store;
}

test('dataService loads sample seed dataset when localStorage is empty or unavailable', () => {
  const seed = getSeedDataset();
  assert.ok(seed.students.length > 0);
  assert.ok(seed.faculty.length > 0);
  assert.ok(seed.departments.length > 0);
  assert.ok(seed.documents.length > 0);

  const loadedWithoutStorage = loadDemoDataset();
  assert.equal(loadedWithoutStorage.students.length, seed.students.length);
});

test('dataService persists and clears browser-local demo state cleanly', () => {
  const store = installMockLocalStorage();
  const seed = getSeedDataset();

  const updatedStudents = [
    ...seed.students,
    {
      ...seed.students[0],
      id: 'stu-test-demo',
      name: 'Demo Test Student',
      rollNumber: 'TEST-999',
    },
  ];

  const saved = saveDemoDataset({ ...seed, students: updatedStudents });
  assert.equal(saved, true);
  assert.ok(store.has(DEMO_STATE_STORAGE_KEY));

  const reloaded = loadDemoDataset();
  assert.equal(reloaded.students.length, seed.students.length + 1);
  assert.equal(reloaded.students[reloaded.students.length - 1].name, 'Demo Test Student');

  clearDemoDataset();
  const reset = loadDemoDataset();
  assert.equal(reset.students.length, seed.students.length);
});

test('buildDemoContextHeaders emits X-Demo headers without auth tokens', () => {
  const headers = buildDemoContextHeaders({
    id: 'user-faculty-1',
    name: 'Dr. Meenakshi',
    email: 'meenakshi@novainstitute.edu.in',
    role: 'faculty',
    departmentId: 'dept-cse',
    avatar: 'MS',
  });

  assert.equal(headers['X-Demo-User-Id'], 'user-faculty-1');
  assert.equal(headers['X-Demo-Role'], 'faculty');
  assert.equal(headers['X-Demo-Dept-Id'], 'dept-cse');
  assert.equal((headers as Record<string, string>)['Authorization'], undefined);
});
