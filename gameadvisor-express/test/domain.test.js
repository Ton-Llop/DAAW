const test = require('node:test');
const assert = require('node:assert');
const Review = require('../src/domain/entities/Review');
const Game = require('../src/domain/entities/Game');
const { ValidationError } = require('../src/domain/errors');

const base = { gameId: 'g1', userId: 'u1', username: 'ana', comment: 'ok' };

test('rating dentro de 1..5 es válido', () => {
  assert.strictEqual(new Review({ ...base, rating: '5' }).rating, 5);
});

test('rating fuera de rango o no entero se rechaza', () => {
  for (const rating of [0, 6, 3.5, 'abc']) {
    assert.throws(() => new Review({ ...base, rating }), ValidationError);
  }
});

test('juego sin título se rechaza', () => {
  assert.throws(() => new Game({ title: ' ', description: 'd', genre: 'g', releaseYear: 2020 }), ValidationError);
});
