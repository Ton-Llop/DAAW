/**
 * Contratos (puertos) que el dominio/aplicación necesita. JavaScript no tiene
 * interfaces, así que se documentan aquí; la capa de infraestructura los implementa
 * y se inyectan en los casos de uso (inversión de dependencias).
 *
 * GameRepository
 *   findAll(): Promise<Game[]>
 *   findById(id): Promise<Game|null>
 *   searchByTitle(text, limit): Promise<Game[]>
 *   save(game): Promise<Game>            // inserta si id es null, actualiza si no
 *   delete(id): Promise<boolean>
 *
 * ReviewRepository
 *   findByGame(gameId): Promise<Review[]>
 *   save(review): Promise<Review>
 *   deleteByGame(gameId): Promise<void>
 *   ratingSummary(gameId): Promise<{ average: number|null, count: number }>
 *   topRated(limit): Promise<{ game: Game, average: number, count: number }[]>
 *
 * UserRepository
 *   findByUsername(username): Promise<User|null>
 *   save(user): Promise<User>
 *
 * PasswordHasher
 *   hash(plain): Promise<string>
 *   compare(plain, hash): Promise<boolean>
 *
 * OffersGateway (servicio externo Game Offers API)
 *   findByGame(gameId): Promise<{ store, price, url }[]>
 */
module.exports = {};
