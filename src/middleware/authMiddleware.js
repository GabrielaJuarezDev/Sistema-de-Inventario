function attachViewContext(req, res, next) {
  res.locals.currentUser = req.session?.user || null;
  res.locals.currentPath = req.path || "/";
  next();
}

function requireAuth(req, res, next) {
  if (req.session?.user) return next();
  return res.redirect("/login");
}

function requireGuest(req, res, next) {
  if (req.session?.user) return res.redirect("/");
  return next();
}

module.exports = {
  attachViewContext,
  requireAuth,
  requireGuest,
};

