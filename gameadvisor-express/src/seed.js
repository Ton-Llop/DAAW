// Datos de ejemplo: crea un admin, un usuario normal, varios juegos y reviews.
// Uso: npm run seed   (borra las colecciones games, reviews y users)
const { connectMongo } = require('./infrastructure/mongo');
const gameRepository = require('./infrastructure/persistence/mongooseGameRepository');
const reviewRepository = require('./infrastructure/persistence/mongooseReviewRepository');
const userRepository = require('./infrastructure/persistence/mongooseUserRepository');
const BcryptPasswordHasher = require('./infrastructure/BcryptPasswordHasher');
const { createGameUseCase } = require('./application/usecases/createGameUseCase');
const { createReviewUseCase } = require('./application/usecases/createReviewUseCase');
const { createUserUseCase } = require('./application/usecases/createUserUseCase');
const MongooseGameModel = require('./infrastructure/persistence/mongooseGameModel');
const MongooseReviewModel = require('./infrastructure/persistence/mongooseReviewModel');
const MongooseUserModel = require('./infrastructure/persistence/mongooseUserModel');

const GAMES = [
  { title: 'The Legend of Zelda: Breath of the Wild', genre: 'Aventura', releaseYear: 2017, description: 'Exploración libre en un Hyrule abierto.' },
  { title: 'The Legend of Zelda: Tears of the Kingdom', genre: 'Aventura', releaseYear: 2023, description: 'Secuela con construcción y nuevas islas en el cielo.' },
  { title: 'Hollow Knight', genre: 'Metroidvania', releaseYear: 2017, description: 'Acción 2D en un reino de insectos en ruinas.' },
  { title: 'Elden Ring', genre: 'RPG de acción', releaseYear: 2022, description: 'Mundo abierto oscuro y combates exigentes.' },
  { title: 'Stardew Valley', genre: 'Simulación', releaseYear: 2016, description: 'Granja, pesca y vida de pueblo.' },
  { title: 'Hades', genre: 'Roguelike', releaseYear: 2020, description: 'Escapa del inframundo una y otra vez.' },
  { title: 'Celeste', genre: 'Plataformas', releaseYear: 2018, description: 'Plataformas de precisión sobre escalar una montaña.' },
];

async function main() {
  const connection = await connectMongo(
    process.env.MONGO_URI || 'mongodb://localhost:27017',
    process.env.DB_NAME || 'gameadvisor',
  );
  try {
    await userRepository.init();
    const gameCreationUseCase = createGameUseCase(gameRepository);
    const reviewCreationUseCase = createReviewUseCase(reviewRepository, gameRepository);
    const userCreationUseCase = createUserUseCase(userRepository, new BcryptPasswordHasher());

    await Promise.all([MongooseGameModel, MongooseReviewModel, MongooseUserModel].map((model) => model.deleteMany({})));

    const admin = await userCreationUseCase.execute({ username: 'admin', password: 'admin123', role: 'admin' });
    const ana = await userCreationUseCase.execute({ username: 'ana', password: 'ana123' });
    const games = [];
    for (const g of GAMES) games.push(await gameCreationUseCase.execute(g));

    const ratings = [[5, 4], [5, 5], [5, 4], [4, 5], [4, 3], [5, 5], [3, 4]];
    for (const [i, [r1, r2]] of ratings.entries()) {
      await reviewCreationUseCase.execute({ gameId: games[i].id, user: admin, rating: r1, comment: 'Muy recomendable.' });
      await reviewCreationUseCase.execute({ gameId: games[i].id, user: ana, rating: r2, comment: 'Me ha gustado mucho.' });
    }

    console.log('Seed completado. Usuarios: admin/admin123 (administrador), ana/ana123 (registrado)');
    console.log('IDs de juegos (útiles para Game Offers API):');
    for (const g of games) console.log(`  ${g.id}  ${g.title}`);
  } finally {
    await connection.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
