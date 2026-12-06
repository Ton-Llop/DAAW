const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Game = require('../src/domain/entities/Game');
const User = require('../src/domain/entities/User');
const Review = require('../src/domain/entities/Review');
const GameModel = require('../src/infrastructure/persistence/mongooseGameModel');
const UserModel = require('../src/infrastructure/persistence/mongooseUserModel');
const ReviewModel = require('../src/infrastructure/persistence/mongooseReviewModel');
const games = require('../src/infrastructure/persistence/mongooseGameRepository');
const users = require('../src/infrastructure/persistence/mongooseUserRepository');
const reviews = require('../src/infrastructure/persistence/mongooseReviewRepository');

const gameId = new mongoose.Types.ObjectId().toString();
const userId = new mongoose.Types.ObjectId().toString();
const gameData = { title: 'Zelda', description: 'Aventura', genre: 'Aventura', releaseYear: 2017 };

test('los modelos validan los campos y las referencias de las entidades', async () => {
  await new GameModel(gameData).validate();
  await assert.rejects(new GameModel({ ...gameData, releaseYear: 2017.5 }).validate());
  await assert.rejects(new UserModel({ username: 'ana', passwordHash: 'hash', role: 'otro' }).validate());
  const data = { gameId, userId, username: 'ana', rating: 5, comment: 'Bien' };
  await new ReviewModel(data).validate();
  for (const rating of [0, 6, 3.5]) {
    await assert.rejects(new ReviewModel({ ...data, rating }).validate());
  }
  await assert.rejects(new ReviewModel({ ...data, gameId: 'incorrecto' }).validate());
  await assert.rejects(new ReviewModel({ ...data, comment: ' ' }).validate());
});

test('guardar cada entidad utiliza su modelo y devuelve una entidad de dominio', async (t) => {
  for (const [Model, repository, entity] of [
    [GameModel, games, new Game(gameData)],
    [UserModel, users, new User({ username: 'ana', passwordHash: 'hash' })],
    [ReviewModel, reviews, new Review({ gameId, userId, username: 'ana', rating: 4, comment: 'Bien' })],
  ]) {
    const save = t.mock.method(Model.prototype, 'save', async function () {
      await this.validate();
      return this;
    });
    const saved = await repository.save(entity);
    assert.ok(saved instanceof entity.constructor);
    assert.equal(typeof saved.id, 'string');
    assert.equal(save.mock.callCount(), 1);
    if (saved instanceof Review) {
      assert.equal(saved.gameId, gameId);
      assert.equal(saved.userId, userId);
    }
    save.mock.restore();
  }
});

test('actualizar un juego conserva el id y activa los validadores del modelo', async (t) => {
  t.mock.method(GameModel, 'findByIdAndUpdate', async (id, data, options) => {
    assert.equal(id, gameId);
    assert.equal(options.runValidators, true);
    assert.equal(options.returnDocument, 'after');
    assert.equal(data.id, undefined);
    return new GameModel({ ...data, _id: id });
  });
  const saved = await games.save(new Game({ ...gameData, id: gameId }));
  assert.ok(saved instanceof Game);
  assert.equal(saved.id, gameId);
});

test('la agregación de valoraciones filtra con ObjectId y devuelve la media', async (t) => {
  t.mock.method(ReviewModel, 'aggregate', async (pipeline) => {
    assert.ok(pipeline[0].$match.gameId instanceof mongoose.Types.ObjectId);
    assert.equal(pipeline[0].$match.gameId.toString(), gameId);
    return [{ average: 4.333333, count: 3 }];
  });
  assert.deepEqual(await reviews.ratingSummary(gameId), { average: 4.33, count: 3 });
});

test('los ids inválidos no generan consultas ni errores de conversión', async () => {
  assert.equal(await games.findById('incorrecto'), null);
  assert.equal(await games.delete('incorrecto'), false);
  assert.deepEqual(await reviews.findByGame('incorrecto'), []);
  assert.deepEqual(await reviews.ratingSummary('incorrecto'), { average: null, count: 0 });
});
