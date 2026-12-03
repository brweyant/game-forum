// Player Two Feedback - a forum for FOOBAW!! and Gunstruction
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

// ---------- Sessions ----------
// No maxAge/expires on the cookie = a "session cookie".
// The browser deletes it when it closes, so the user stays logged in
// until they close the browser or click Log out.
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' }
}));

// Make the logged-in user and any flash message available in every page
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  res.locals.currentPath = req.path;
  delete req.session.flash;
  next();
});

function flash(req, type, message) {
  req.session.flash = { type, message };
}

// ---------- Login guard ----------
// Any route that uses this middleware cannot be reached unless logged in.
// This blocks the page AND the form submission, so typing the URL
// directly or submitting a form from outside the site won't work.
function requireLogin(req, res, next) {
  if (!req.session.user) {
    flash(req, 'error', 'You must be logged in to do that.');
    req.session.returnTo = req.method === 'GET' ? req.originalUrl : '/';
    return res.redirect('/login');
  }
  next();
}

// Small helper to wrap async routes so errors go to the error handler
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

// ---------- Public pages ----------

// 1. Home
app.get('/', wrap(async (req, res) => {
  const [games] = await db.query(`
    SELECT g.*, COUNT(p.id) AS post_count, ROUND(AVG(p.rating), 1) AS avg_rating
    FROM games g LEFT JOIN posts p ON p.game_id = g.id
    GROUP BY g.id ORDER BY g.id`);
  const [recent] = await db.query(`
    SELECT p.id, p.title, p.rating, p.created_at, u.display_name, g.title AS game_title, g.slug
    FROM posts p JOIN users u ON u.id = p.user_id JOIN games g ON g.id = p.game_id
    ORDER BY p.created_at DESC LIMIT 5`);
  res.render('home', { title: 'Home', games, recent });
}));

// 2. Game feedback page (READ)
app.get('/games/:slug', wrap(async (req, res) => {
  const [[game]] = await db.query('SELECT * FROM games WHERE slug = ?', [req.params.slug]);
  if (!game) return res.status(404).render('404', { title: 'Not Found' });
  const [posts] = await db.query(`
    SELECT p.*, u.display_name FROM posts p JOIN users u ON u.id = p.user_id
    WHERE p.game_id = ? ORDER BY p.created_at DESC`, [game.id]);
  res.render('game', { title: game.title, game, posts });
}));

// 3. About page
app.get('/about', (req, res) => res.render('about', { title: 'About' }));

// ---------- Accounts ----------

// 4. Register
app.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('register', { title: 'Register', form: {} });
});

app.post('/register', wrap(async (req, res) => {
  const username = (req.body.username || '').trim();
  const displayName = (req.body.display_name || '').trim();
  const { password, confirm } = req.body;
  const form = { username, display_name: displayName };

  let error = null;
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) error = 'Username must be 3-30 letters, numbers or underscores.';
  else if (!displayName || displayName.length > 50) error = 'Please enter a display name (up to 50 characters).';
  else if (!password || password.length < 6) error = 'Password must be at least 6 characters.';
  else if (password !== confirm) error = 'Passwords do not match.';

  if (!error) {
    const [taken] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
    if (taken.length) error = 'That username is already taken.';
  }
  if (error) return res.status(400).render('register', { title: 'Register', form, error });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await db.query(
    'INSERT INTO users (username, display_name, password_hash) VALUES (?, ?, ?)',
    [username, displayName, hash]);
  req.session.user = { id: result.insertId, username, displayName };
  flash(req, 'success', `Welcome, ${displayName}! Your account is ready.`);
  res.redirect('/');
}));

// 5. Login
app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login', { title: 'Log In', form: {} });
});

app.post('/login', wrap(async (req, res) => {
  const username = (req.body.username || '').trim();
  const [[row]] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
  const ok = row && await bcrypt.compare(req.body.password || '', row.password_hash);
  if (!ok) {
    return res.status(401).render('login', {
      title: 'Log In', form: { username }, error: 'Wrong username or password.'
    });
  }
  const returnTo = req.session.returnTo || '/';
  req.session.regenerate(err => {
    if (err) throw err;
    req.session.user = { id: row.id, username: row.username, displayName: row.display_name };
    flash(req, 'success', `Welcome back, ${row.display_name}!`);
    res.redirect(returnTo);
  });
}));

// Logout
app.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

// ---------- Logged-in only pages (CRUD) ----------

// 6. New post form (CREATE)
app.get('/posts/new', requireLogin, wrap(async (req, res) => {
  const [games] = await db.query('SELECT id, title, slug FROM games ORDER BY id');
  const preselect = games.find(g => g.slug === req.query.game);
  res.render('post-form', {
    title: 'New Feedback', games, mode: 'create',
    post: { game_id: preselect ? preselect.id : '', rating: 5 }
  });
}));

function validatePost(body) {
  const post = {
    game_id: parseInt(body.game_id, 10),
    title: (body.title || '').trim(),
    rating: parseInt(body.rating, 10),
    body: (body.body || '').trim()
  };
  let error = null;
  if (!post.game_id) error = 'Pick which game this feedback is for.';
  else if (!post.title || post.title.length > 120) error = 'Title is required (up to 120 characters).';
  else if (!(post.rating >= 1 && post.rating <= 5)) error = 'Rating must be from 1 to 5.';
  else if (post.body.length < 10) error = 'Feedback must be at least 10 characters.';
  return { post, error };
}

app.post('/posts', requireLogin, wrap(async (req, res) => {
  const { post, error } = validatePost(req.body);
  const [games] = await db.query('SELECT id, title, slug FROM games ORDER BY id');
  if (error) return res.status(400).render('post-form', { title: 'New Feedback', games, mode: 'create', post, error });

  await db.query(
    'INSERT INTO posts (user_id, game_id, title, rating, body) VALUES (?, ?, ?, ?, ?)',
    [req.session.user.id, post.game_id, post.title, post.rating, post.body]);
  const game = games.find(g => g.id === post.game_id);
  flash(req, 'success', 'Your feedback was posted!');
  res.redirect(`/games/${game.slug}`);
}));

// 7. My Posts dashboard (manage your own posts)
app.get('/my-posts', requireLogin, wrap(async (req, res) => {
  const [posts] = await db.query(`
    SELECT p.*, g.title AS game_title, g.slug FROM posts p JOIN games g ON g.id = p.game_id
    WHERE p.user_id = ? ORDER BY p.created_at DESC`, [req.session.user.id]);
  res.render('my-posts', { title: 'My Posts', posts });
}));

// Load a post only if the logged-in user owns it
async function getOwnPost(req) {
  const [[post]] = await db.query('SELECT * FROM posts WHERE id = ? AND user_id = ?',
    [req.params.id, req.session.user.id]);
  return post;
}

// 8. Edit form (UPDATE)
app.get('/posts/:id/edit', requireLogin, wrap(async (req, res) => {
  const post = await getOwnPost(req);
  if (!post) {
    flash(req, 'error', "That post doesn't exist or isn't yours.");
    return res.redirect('/my-posts');
  }
  const [games] = await db.query('SELECT id, title, slug FROM games ORDER BY id');
  res.render('post-form', { title: 'Edit Feedback', games, mode: 'edit', post });
}));

app.post('/posts/:id/edit', requireLogin, wrap(async (req, res) => {
  const existing = await getOwnPost(req);
  if (!existing) {
    flash(req, 'error', "That post doesn't exist or isn't yours.");
    return res.redirect('/my-posts');
  }
  const { post, error } = validatePost(req.body);
  post.id = existing.id;
  if (error) {
    const [games] = await db.query('SELECT id, title, slug FROM games ORDER BY id');
    return res.status(400).render('post-form', { title: 'Edit Feedback', games, mode: 'edit', post, error });
  }
  await db.query(
    'UPDATE posts SET game_id = ?, title = ?, rating = ?, body = ? WHERE id = ? AND user_id = ?',
    [post.game_id, post.title, post.rating, post.body, existing.id, req.session.user.id]);
  flash(req, 'success', 'Your feedback was updated.');
  res.redirect('/my-posts');
}));

// DELETE
app.post('/posts/:id/delete', requireLogin, wrap(async (req, res) => {
  const [result] = await db.query('DELETE FROM posts WHERE id = ? AND user_id = ?',
    [req.params.id, req.session.user.id]);
  flash(req, result.affectedRows ? 'success' : 'error',
    result.affectedRows ? 'Your feedback was deleted.' : "That post doesn't exist or isn't yours.");
  res.redirect('/my-posts');
}));

// ---------- Errors ----------
app.use((req, res) => res.status(404).render('404', { title: 'Not Found' }));

app.use((err, req, res, next) => {
  console.error(err);
  const dbDown = ['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(err.code);
  res.status(500).send(dbDown
    ? `<h1>Database problem</h1><p>${err.code}: check that MySQL is running and your .env settings are right, and that you ran db/schema.sql.</p>`
    : '<h1>Something went wrong</h1><p>Check the terminal for details.</p>');
});

app.listen(PORT, () => {
  console.log(`Player Two Feedback running at http://localhost:${PORT}`);
});
