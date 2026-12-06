const { ValidationError } = require('../errors');

const ROLES = Object.freeze({ ADMIN: 'admin', REGISTERED: 'registered' });

class User {
  constructor({ id = null, username, passwordHash, role = ROLES.REGISTERED }) {
    this.id = id;
    this.username = String(username ?? '').trim();
    this.passwordHash = passwordHash;
    this.role = role;
    this.validate();
  }

  validate() {
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(this.username)) {
      throw new ValidationError('El usuario debe tener 3-30 caracteres alfanuméricos o _');
    }
    if (!this.passwordHash) throw new ValidationError('La contraseña es obligatoria');
    if (!Object.values(ROLES).includes(this.role)) throw new ValidationError('Rol no válido');
  }

  isAdmin() {
    return this.role === ROLES.ADMIN;
  }
}

User.ROLES = ROLES;

module.exports = User;
