const User = require('../domain/User');

class MongoUserRepository {
  constructor(db) {
    this.col = db.collection('users');
  }

  async init() {
    await this.col.createIndex({ username: 1 }, { unique: true });
  }

  async findByUsername(username) {
    const doc = await this.col.findOne({ username });
    return doc && new User({ ...doc, id: String(doc._id) });
  }

  async save(user) {
    const { id, ...data } = user;
    const { insertedId } = await this.col.insertOne(data);
    return new User({ ...data, id: String(insertedId) });
  }
}

module.exports = MongoUserRepository;
