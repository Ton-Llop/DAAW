const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const mongo = require('../src/infrastructure/mongo');
const gameRepository = require('../src/infrastructure/persistence/mongooseGameRepository');
const reviewRepository = require('../src/infrastructure/persistence/mongooseReviewRepository');
const userRepository = require('../src/infrastructure/persistence/mongooseUserRepository');
const HttpOffersGateway = require('../src/infrastructure/HttpOffersGateway');
const BcryptPasswordHasher = require('../src/infrastructure/BcryptPasswordHasher');
const Game = require('../src/domain/entities/Game');
const User = require('../src/domain/entities/User');

test('los routers y controladores conservan las URLs, sesiones y permisos', async (t) => {
  const game = { id: 'g1', title: 'Zelda', description: 'Aventura', genre: 'Aventura', releaseYear: 2017 };
  const writes = [];
  // Se prueba la app con su composición real (casos de uso incluidos) simulando solo la infraestructura.
  const mocks = [
    [gameRepository, {
      async findAll() { return [new Game(game)]; },
      async findById(id) { return id === 'missing' ? null : new Game({ ...game, id }); },
      async searchByTitle(text) { return text === 'zelda' ? [new Game(game)] : []; },
      async save(entity) {
        writes.push([entity.id ? 'update' : 'create', entity]);
        return new Game({ ...entity, id: entity.id || 'g1' });
      },
      async delete(id) { writes.push(['delete', id]); return true; },
    }],
    [reviewRepository, {
      async findByGame() { return []; },
      async ratingSummary() { return { average: null, count: 0 }; },
      async topRated() { return [{ game: new Game(game), average: 5, count: 2 }]; },
      async save(review) { writes.push(['review', review]); return review; },
      async deleteByGame() {},
    }],
    [userRepository, {
      async init() {},
      async findByUsername(username) {
        return username === 'admin' ? new User({ id: 'admin1', username, passwordHash: 'hash', role: 'admin' }) : null;
      },
      async save(user) { return new User({ ...user, id: 'u1' }); },
    }],
    [HttpOffersGateway.prototype, { async findByGame() { return []; } }],
    [BcryptPasswordHasher.prototype, {
      async hash() { return 'hash'; },
      async compare(plain) { return plain === 'correcta'; },
    }],
  ];
  for (const [target, methods] of mocks) {
    for (const [name, method] of Object.entries(methods)) {
      t.mock.method(target, name, method);
    }
  }
  t.mock.method(mongo, 'connectMongo', async () => ({ getClient: () => ({}) }));
  t.mock.method(MongoStore, 'create', () => new session.MemoryStore());
  const createApp = require('../src/infrastructure/app');
  const app = await createApp();
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  function request(path, { data, cookie } = {}) {
    const headers = {};
    if (cookie) headers.cookie = cookie;
    return fetch(baseUrl + path, {
      method: data ? 'POST' : 'GET', redirect: 'manual', headers,
      body: data ? new URLSearchParams(data) : undefined,
    });
  }

  await t.test('consulta pública del catálogo, ficha, ranking y búsqueda AJAX', async () => {
    for (const path of ['/games', '/games/g1', '/games/top', '/register', '/login']) {
      const response = await request(path);
      assert.equal(response.status, 200, path);
      assert.match(await response.text(), /GameAdvisor/);
    }
    const response = await request('/api/v1/games/search?q=zelda');
    assert.deepEqual(await response.json(), [{ id: 'g1', title: 'Zelda', genre: 'Aventura', releaseYear: 2017 }]);
    assert.equal((await request('/games/missing')).status, 404);
  });

  await t.test('las operaciones protegidas rechazan al visitante antes de invocar los casos de uso', async () => {
    for (const path of ['/games', '/games/g1/edit', '/games/g1/delete', '/games/g1/reviews']) {
      const response = await request(path, { data: { title: 'Juego' } });
      assert.equal(response.status, 302);
      assert.match(response.headers.get('location'), /^\/login\?next=/);
    }
    assert.equal(writes.length, 0);
  });

  let userCookie;
  await t.test('el usuario registrado publica reviews pero no puede gestionar juegos', async () => {
    const registration = await request('/register', { data: { username: 'ana', password: 'correcta' } });
    userCookie = registration.headers.get('set-cookie').split(';')[0];
    assert.equal(registration.headers.get('location'), '/games');
    assert.equal((await request('/games/new', { cookie: userCookie })).status, 403);
    for (const path of ['/games', '/games/g1/edit', '/games/g1/delete']) {
      assert.equal((await request(path, { cookie: userCookie, data: { title: 'Juego' } })).status, 403);
    }
    const response = await request('/games/g1/reviews', { cookie: userCookie, data: { rating: '5', comment: 'Bien' } });
    assert.equal(response.headers.get('location'), '/games/g1#reviews');
    assert.equal(writes[0][0], 'review');
    assert.equal(writes[0][1].userId, 'u1');
    assert.equal(writes[0][1].username, 'ana');
    const invalid = await request('/games/g1/reviews', { cookie: userCookie, data: { rating: '5', comment: '' } });
    assert.equal(invalid.status, 400);
    assert.match(await invalid.text(), /El comentario es obligatorio/);
  });

  await t.test('el administrador gestiona juegos y recibe errores de validación en el formulario', async () => {
    const login = await request('/login', { data: { username: 'admin', password: 'correcta', next: 'https://example.com' } });
    const cookie = login.headers.get('set-cookie').split(';')[0];
    assert.equal(login.headers.get('location'), '/games');
    for (const path of ['/games/new', '/games/g1/edit']) {
      assert.equal((await request(path, { cookie })).status, 200);
    }
    for (const path of ['/games', '/games/g1/edit', '/games/g1/delete']) {
      assert.equal((await request(path, { cookie, data: game })).status, 302);
    }
    assert.deepEqual(writes.slice(1).map(([operation]) => operation), ['create', 'update', 'delete']);
    const invalid = await request('/games', { cookie, data: { title: '' } });
    assert.equal(invalid.status, 400);
    assert.match(await invalid.text(), /El título es obligatorio/);
  });

  await t.test('logout elimina el acceso autenticado y las credenciales inválidas devuelven 401', async () => {
    assert.equal((await request('/logout', { cookie: userCookie, data: {} })).status, 302);
    const response = await request('/games/g1/reviews', { cookie: userCookie, data: { rating: '5', comment: 'Bien' } });
    assert.match(response.headers.get('location'), /^\/login\?next=/);
    assert.equal((await request('/login', { data: { username: 'ana', password: 'incorrecta' } })).status, 401);
  });
});
