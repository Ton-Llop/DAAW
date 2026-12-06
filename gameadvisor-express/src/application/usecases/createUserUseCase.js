const User = require('../../domain/entities/User');
const { ValidationError, ConflictError } = require('../../domain/errors');

function createUserUseCase(userRepository, passwordHasher) {
  return {
    async execute({ username, password, role = User.ROLES.REGISTERED }) {
      if (!password || password.length < 6) {
        throw new ValidationError('La contraseña debe tener al menos 6 caracteres');
      }
      if (await userRepository.findByUsername(username)) {
        throw new ConflictError('Ese nombre de usuario ya existe');
      }
      const user = new User({ username, passwordHash: await passwordHasher.hash(password), role });
      return userRepository.save(user);
    },
  };
}

module.exports = { createUserUseCase };
