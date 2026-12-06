const MongooseGameModel = require('./mongooseGameModel');
const Game = require('../../domain/entities/Game');
const { toObjectId } = require('../mongo');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function toPersistence(game) {
  return { title: game.title, description: game.description, genre: game.genre, releaseYear: game.releaseYear };
}

function toDomain(document) {
  return new Game({ id: document._id.toString(), ...toPersistence(document) });
}

async function findAll() {
  const documents = await MongooseGameModel.find().sort({ title: 1 });
  return documents.map(toDomain);
}

async function findById(id) {
  if (!toObjectId(id)) return null;
  const document = await MongooseGameModel.findById(id);
  return document ? toDomain(document) : null;
}

async function searchByTitle(text, limit = 8) {
  const documents = await MongooseGameModel.find({ title: { $regex: escapeRegex(text), $options: 'i' } })
    .sort({ title: 1 }).limit(limit);
  return documents.map(toDomain);
}

async function save(game) {
  if (game.id) {
    const document = await MongooseGameModel.findByIdAndUpdate(game.id, toPersistence(game), {
      returnDocument: 'after', runValidators: true,
    });
    return document ? toDomain(document) : null;
  }
  const document = new MongooseGameModel(toPersistence(game));
  await document.save();
  return toDomain(document);
}

async function deleteGame(id) {
  const _id = toObjectId(id);
  if (!_id) return false;
  const { deletedCount } = await MongooseGameModel.deleteOne({ _id });
  return deletedCount === 1;
}

module.exports = { findAll, findById, searchByTitle, save, delete: deleteGame };
