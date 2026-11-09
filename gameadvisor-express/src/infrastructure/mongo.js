const { MongoClient, ObjectId } = require('mongodb');

async function connectMongo(uri) {
  const client = new MongoClient(uri);
  await client.connect();
  return client;
}

// Convierte un id de texto a ObjectId; devuelve null si no es válido.
function toObjectId(id) {
  return ObjectId.isValid(id) && String(new ObjectId(id)) === String(id) ? new ObjectId(id) : null;
}

module.exports = { connectMongo, toObjectId };
