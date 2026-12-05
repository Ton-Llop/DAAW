const mongoose = require('mongoose');

async function connectMongo(uri, dbName) {
  try {
    await mongoose.connect(uri, { dbName });
    return mongoose.connection;
  } catch (error) {
    console.error('No se pudo conectar a MongoDB:', error.message);
    throw error;
  }
}

// Convierte un id de texto a ObjectId; devuelve null si no es válido.
function toObjectId(id) {
  return mongoose.isObjectIdOrHexString(id) ? new mongoose.Types.ObjectId(id) : null;
}

module.exports = { connectMongo, toObjectId };
