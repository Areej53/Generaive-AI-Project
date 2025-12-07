// simple LocalStorage-based auth utilities

const USERS_KEY = 'transpovision_users';
const SESSION_KEY = 'transpovision_session';

export function signup({ username, email, password }) {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  if (users.find(u => u.email === email)) {
    throw new Error('Email already registered');
  }
  users.push({ username, email, password });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  // auto-login after signup
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email, username }));
  return { email, username };
}

export function login({ email, password }) {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const u = users.find(x => x.email === email && x.password === password);
  if (!u) throw new Error('Invalid credentials');
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: u.email, username: u.username }));
  return { email: u.email, username: u.username };
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function currentUser() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
}

export function requireAuth() {
  return !!localStorage.getItem(SESSION_KEY);
}
