const express = require('express');

function createUserRouter(userController) {
  const router = express.Router();

  router.get('/register', userController.showRegistrationForm);
  router.post('/register', userController.register);
  router.get('/login', userController.showLoginForm);
  router.post('/login', userController.login);
  router.post('/logout', userController.logout);

  return router;
}

module.exports = { createUserRouter };
