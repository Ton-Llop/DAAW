// Deja el usuario de la sesión disponible en todas las vistas Pug.
function localsMiddleware(req, res, next) {
  res.locals.user = req.session.user || null;
  next();
}

module.exports = { localsMiddleware };
