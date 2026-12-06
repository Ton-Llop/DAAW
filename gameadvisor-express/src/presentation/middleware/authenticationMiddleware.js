function requireLogin(req, res, next) {
  if (req.session.user) return next();
  res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
}

function requireAdmin(req, res, next) {
  if (!req.session.user) return requireLogin(req, res, next);
  if (req.session.user.role === 'admin') return next();
  res.status(403).render('error', { status: 403, message: 'Solo los administradores pueden hacer esto' });
}

module.exports = { requireLogin, requireAdmin };
