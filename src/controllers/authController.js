const bcrypt = require('bcrypt');
const accountModel = require('../models/accountModel');

const USERNAME_MIN = 3;
const USERNAME_MAX = 20;
const PASSWORD_MIN = 8;

function isValidUsername(username) {
  if (!username) return false;

  const u = username.trim();
  if (u.length < USERNAME_MIN || u.length > USERNAME_MAX) return false;
  if (/\s/.test(u)) return false;

  return true;
}

function isValidPassword(password) {
  if (!password) return false;
  if (password.length < PASSWORD_MIN) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  if (!/[^A-Za-z0-9]/.test(password)) return false;
  return true;
}

async function showAccountAccessPage(req, res) {
  if (req.session.user) return res.redirect('/');
  res.render('pages/accountAccess', { error: null });
}

async function register(req, res, next) {
  try {
    const { username, password, passwordConfirm } = req.body;

    const usernameTrim = (username || '').trim();

    if (!usernameTrim || !password || !passwordConfirm) {
      return res.status(400).render('pages/accountAccess', { error: 'Fill all fields.' });
    }

    if (!isValidUsername(usernameTrim)) {
      return res.status(400).render('pages/accountAccess', {
        error: `Username must be ${USERNAME_MIN}-${USERNAME_MAX} characters and contain no spaces.`
      });
    }

    if (password !== passwordConfirm) {
      return res.status(400).render('pages/accountAccess', { error: 'Passwords do not match.' });
    }

    if (!isValidPassword(password)) {
      return res.status(400).render('pages/accountAccess', {
        error: 'Password must be at least 8 chars and include: uppercase, lowercase, number and special character.'
      });
    }

    const existing = await accountModel.getAccountByUsername(usernameTrim);
    if (existing) {
      return res.status(409).render('pages/accountAccess', { error: 'Username already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await accountModel.addAccount(usernameTrim, passwordHash);

    const created = await accountModel.getAccountByUsername(usernameTrim);

    req.session.user = {
      id: created._id.toString(),
      username: created.username,
      role: created.role
    };

    res.redirect('/');
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    const usernameTrim = (username || '').trim();

    if (!usernameTrim || !password) {
      return res.status(400).render('pages/accountAccess', { error: 'Fill all fields.' });
    }

    const user = await accountModel.getAccountByUsername(usernameTrim);
    if (!user) {
      return res.status(401).render('pages/accountAccess', { error: 'Invalid username or password.' });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).render('pages/accountAccess', { error: 'Invalid username or password.' });
    }

    req.session.user = {
      id: user._id.toString(),
      username: user.username,
      role: user.role
    };

    res.redirect('/');
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.redirect('/');
  });
}

function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/accountAccess');
  next();
}

function requireGuest(req, res, next) {
  if (req.session.user) return res.redirect('/');
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) return res.redirect('/accountAccess');
  if (req.session.user.role !== 'admin') return res.redirect('/');
  next();
}

async function getUsernameById(userId) {
  try {
    if (!userId) return 'Unknown';

    const user = await accountModel.getAccountById(userId);
    return user ? user.username : 'Unknown';
  } catch (err) {
    return 'Unknown';
  }
}

module.exports = {
  isValidUsername,
  isValidPassword,
  showAccountAccessPage,
  register,
  login,
  logout,
  requireAuth,
  requireGuest,
  requireAdmin,
  getUsernameById
};
