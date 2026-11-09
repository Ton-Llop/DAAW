const Game = require('../domain/Game');
const { toObjectId } = require('./mongo');

// Escapa caracteres especiales para que la búsqueda sea literal (evita inyección de regex).
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function toGame(doc) {
  return doc && new Game({ id: String(doc._id), ...doc });
}

class MongoGameRepository {
  constructor(db) {
    this.col = db.collection('games');
  }

  async findAll() {
    return (await this.col.find().sort({ title: 1 }).toArray()).map(toGame);
  }

  async findById(id) {
    const _id = toObjectId(id);
    return _id ? toGame(await this.col.findOne({ _id })) : null;
  }

  async searchByTitle(text, limit) {
    const docs = await this.col
      .find({ title: { $regex: escapeRegex(text), $options: 'i' } })
      .sort({ title: 1 })
      .limit(limit)
      .toArray();
    return docs.map(toGame);
  }

  async save(game) {
    const { id, ...data } = game;
    if (id) {
      await this.col.updateOne({ _id: toObjectId(id) }, { $set: data });
      return game;
    }
    const { insertedId } = await this.col.insertOne(data);
    return new Game({ ...data, id: String(insertedId) });
  }

  async delete(id) {
    const { deletedCount } = await this.col.deleteOne({ _id: toObjectId(id) });
    return deletedCount === 1;
  }
}

module.exports = MongoGameRepository;
