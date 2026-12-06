const { ValidationError, NotFoundError, ConflictError } = require('../../domain/errors');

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

module.exports = { notFound, errorHandler };
