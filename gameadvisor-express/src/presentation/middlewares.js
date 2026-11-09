const { ValidationError, NotFoundError, ConflictError } = require('../domain/errors');

// Deja el usuario de la sesión disponible en todas las vistas Pug.
function currentUser(req, res, next) {
  res.locals.user = req.session.user || null;
  next();
}

function requireLogin(req, res, next) {
  if (req.session.user) return next();
  res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
}

function requireAdmin(req, res, next) {
  if (!req.session.user) return requireLogin(req, res, next);
  if (req.session.user.role === 'admin') return next();
  res.status(403).render('error', { status: 403, message: 'Solo los administradores pueden hacer esto' });
}

function notFound(req, res) {
  res.status(404).render('error', { status: 404, message: 'Página no encontrada' });
}

// Traduce errores de dominio a códigos HTTP.
function errorHandler(err, req, res, next) {
  const status =
    err instanceof NotFoundError ? 404 :
    err instanceof ValidationError ? 400 :
    err instanceof ConflictError ? 409 : 500;
  if (status === 500) console.error(err);
  const message = status === 500 ? 'Error interno del servidor' : err.message;
  if (req.path.startsWith('/api/')) return res.status(status).json({ error: message });
  res.status(status).render('error', { status, message });
}

module.exports = { currentUser, requireLogin, requireAdmin, notFound, errorHandler };
