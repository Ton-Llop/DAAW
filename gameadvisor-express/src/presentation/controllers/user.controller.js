const { ValidationError, ConflictError } = require('../../domain/errors');

// Solo se permiten redirecciones internas tras el login.
const safeNext = (next) => (typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : '/games');

function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.user = { id: user.id, username: user.username, role: user.role };
      resolve();
    });
  });
}

function createUserController(createUserUseCase, loginUserUseCase) {
  return {
    showRegistrationForm(req, res) {
      res.render('auth/register');
    },

    async register(req, res, next) {
      try {
        const user = await createUserUseCase.execute({ username: req.body.username, password: req.body.password });
        await startSession(req, user);
        res.redirect('/games');
      } catch (error) {
        if (!(error instanceof ValidationError || error instanceof ConflictError)) return next(error);
        res.status(400).render('auth/register', { error: error.message, username: req.body.username });
      }
    },

    showLoginForm(req, res) {
      res.render('auth/login', { next: req.query.next });
    },

    async login(req, res, next) {
      try {
        const user = await loginUserUseCase.execute({ username: req.body.username, password: req.body.password });
        if (!user) {
          return res.status(401).render('auth/login', {
            error: 'Usuario o contraseña incorrectos', username: req.body.username, next: req.body.next,
          });
        }
        await startSession(req, user);
        res.redirect(safeNext(req.body.next));
      } catch (error) {
        next(error);
      }
    },

    logout(req, res, next) {
      req.session.destroy((error) => (error ? next(error) : res.redirect('/games')));
    },
  };
}

module.exports = { createUserController };
