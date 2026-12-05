const User = require('../../domain/User');
const { ValidationError, ConflictError } = require('../../domain/errors');

class AuthUseCases {
  constructor({ userRepository, passwordHasher }) {
    this.users = userRepository;
    this.hasher = passwordHasher;
  }

  async register({ username, password, role = User.ROLES.REGISTERED }) {
    if (!password || password.length < 6) {
      throw new ValidationError('La contraseña debe tener al menos 6 caracteres');
    }
    if (await this.users.findByUsername(username)) {
      throw new ConflictError('Ese nombre de usuario ya existe');
    }
    const user = new User({ username, passwordHash: await this.hasher.hash(password), role });
    return this.users.save(user);
  }

  // Devuelve el usuario si las credenciales son correctas, null si no.
  async login({ username, password }) {
    const user = await this.users.findByUsername(String(username ?? '').trim());
    if (!user) return null;
    return (await this.hasher.compare(String(password ?? ''), user.passwordHash)) ? user : null;
  }
}

module.exports = AuthUseCases;
