const MongooseReviewModel = require('./mongooseReviewModel');
const MongooseGameModel = require('./mongooseGameModel');
const Review = require('../../domain/entities/Review');
const Game = require('../../domain/entities/Game');
const { toObjectId } = require('../mongo');

const round = (number) => Math.round(number * 100) / 100;

function toPersistence(review) {
  return {
    gameId: review.gameId, userId: review.userId, username: review.username,
    rating: review.rating, comment: review.comment, createdAt: review.createdAt,
  };
}

function toDomain(document) {
  return new Review({
    ...toPersistence(document), id: document._id.toString(),
    gameId: document.gameId.toString(), userId: document.userId.toString(),
  });
}

async function findByGame(gameId) {
  const _id = toObjectId(gameId);
  if (!_id) return [];
  const documents = await MongooseReviewModel.find({ gameId: _id }).sort({ createdAt: -1 });
  return documents.map(toDomain);
}

async function save(review) {
  const document = new MongooseReviewModel(toPersistence(review));
  await document.save();
  return toDomain(document);
}

async function deleteByGame(gameId) {
  const _id = toObjectId(gameId);
  if (_id) await MongooseReviewModel.deleteMany({ gameId: _id });
}

async function ratingSummary(gameId) {
  const _id = toObjectId(gameId);
  if (!_id) return { average: null, count: 0 };
  // Mongoose no convierte automáticamente los ids en pipelines de agregación.
  const [result] = await MongooseReviewModel.aggregate([
    { $match: { gameId: _id } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return result ? { average: round(result.average), count: result.count } : { average: null, count: 0 };
}

async function topRated(limit = 10) {
  const results = await MongooseReviewModel.aggregate([
    { $group: { _id: '$gameId', average: { $avg: '$rating' }, count: { $sum: 1 } } },
    { $sort: { average: -1, count: -1 } },
    { $limit: limit },
    { $lookup: { from: MongooseGameModel.collection.name, localField: '_id', foreignField: '_id', as: 'game' } },
    { $unwind: '$game' },
  ]);
  return results.map((result) => ({
    game: new Game({
      id: result.game._id.toString(), title: result.game.title, description: result.game.description,
      genre: result.game.genre, releaseYear: result.game.releaseYear,
    }),
    average: round(result.average), count: result.count,
  }));
}

module.exports = { findByGame, save, deleteByGame, ratingSummary, topRated };
