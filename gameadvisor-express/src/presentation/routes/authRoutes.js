const express = require('express');
const { ValidationError, ConflictError } = require('../../domain/errors');

// Solo se permiten redirecciones internas tras el login (evita open redirect).
const safeNext = (next) => (typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : '/games');

// Guarda en sesión solo lo imprescindible (nunca el hash de la contraseña).
function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.user = { id: user.id, username: user.username, role: user.role };
      resolve();
    });
  });
}

module.exports = function authRoutes({ authUseCases }) {
  const router = express.Router();

  router.get('/register', (req, res) => res.render('auth/register'));

  router.post('/register', async (req, res) => {
    try {
      const user = await authUseCases.register({ username: req.body.username, password: req.body.password });
      await startSession(req, user);
      res.redirect('/games');
    } catch (err) {
      if (!(err instanceof ValidationError || err instanceof ConflictError)) throw err;
      res.status(400).render('auth/register', { error: err.message, username: req.body.username });
    }
  });

  router.get('/login', (req, res) => res.render('auth/login', { next: req.query.next }));

  router.post('/login', async (req, res) => {
    const user = await authUseCases.login(req.body);
    if (!user) {
      return res.status(401).render('auth/login', {
        error: 'Usuario o contraseña incorrectos', username: req.body.username, next: req.body.next,
      });
    }
    await startSession(req, user);
    res.redirect(safeNext(req.body.next));
  });

  router.post('/logout', (req, res, next) => {
    req.session.destroy((err) => (err ? next(err) : res.redirect('/games')));
  });

  return router;
};
