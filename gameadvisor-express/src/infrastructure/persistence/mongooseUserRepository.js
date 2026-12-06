const MongooseUserModel = require('./mongooseUserModel');
const User = require('../../domain/entities/User');

function toPersistence(user) {
  return { username: user.username, passwordHash: user.passwordHash, role: user.role };
}

function toDomain(document) {
  return new User({ id: document._id.toString(), ...toPersistence(document) });
}

async function init() {
  await MongooseUserModel.init();
}

async function findByUsername(username) {
  const document = await MongooseUserModel.findOne({ username });
  return document ? toDomain(document) : null;
}

async function save(user) {
  const document = new MongooseUserModel(toPersistence(user));
  await document.save();
  return toDomain(document);
}

module.exports = { init, findByUsername, save };
