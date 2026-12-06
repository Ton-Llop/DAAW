// Devuelve el usuario si las credenciales son correctas, null si no.
function createLoginUserUseCase(userRepository, passwordHasher) {
  return {
    async execute({ username, password }) {
      const user = await userRepository.findByUsername(String(username ?? '').trim());
      if (!user) return null;
      const passwordMatches = await passwordHasher.compare(String(password ?? ''), user.passwordHash);
      return passwordMatches ? user : null;
    },
  };
}

module.exports = { createLoginUserUseCase };
