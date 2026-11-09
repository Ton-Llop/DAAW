const Review = require('../domain/Review');
const Game = require('../domain/Game');
const { toObjectId } = require('./mongo');

function toReview(doc) {
  return new Review({ ...doc, id: String(doc._id), gameId: String(doc.gameId), userId: String(doc.userId) });
}

const round = (n) => Math.round(n * 100) / 100;

class MongoReviewRepository {
  constructor(db) {
    this.col = db.collection('reviews');
  }

  async findByGame(gameId) {
    const _id = toObjectId(gameId);
    if (!_id) return [];
    return (await this.col.find({ gameId: _id }).sort({ createdAt: -1 }).toArray()).map(toReview);
  }

  async save(review) {
    const { id, ...data } = review;
    const doc = { ...data, gameId: toObjectId(review.gameId), userId: toObjectId(review.userId) };
    const { insertedId } = await this.col.insertOne(doc);
    return new Review({ ...review, id: String(insertedId) });
  }

  async deleteByGame(gameId) {
    await this.col.deleteMany({ gameId: toObjectId(gameId) });
  }

  async ratingSummary(gameId) {
    const [r] = await this.col
      .aggregate([
        { $match: { gameId: toObjectId(gameId) } },
        { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
      ])
      .toArray();
    return r ? { average: round(r.average), count: r.count } : { average: null, count: 0 };
  }

  // Ranking calculado a partir de las reviews almacenadas (pipeline de agregación).
  async topRated(limit) {
    const rows = await this.col
      .aggregate([
        { $group: { _id: '$gameId', average: { $avg: '$rating' }, count: { $sum: 1 } } },
        { $sort: { average: -1, count: -1 } },
        { $limit: limit },
        { $lookup: { from: 'games', localField: '_id', foreignField: '_id', as: 'game' } },
        { $unwind: '$game' },
      ])
      .toArray();
    return rows.map((r) => ({
      game: new Game({ id: String(r.game._id), ...r.game }),
      average: round(r.average),
      count: r.count,
    }));
  }
}

module.exports = MongoReviewRepository;
