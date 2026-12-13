import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';

describe('GET /api/catalogos (BE-07)', () => {
  it('devuelve todos los catálogos con value y label en español', async () => {
    const res = await request(app).get('/api/catalogos');

    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /application\/json/);

    const { data } = res.body;
    assert.ok(data);
    assert.equal(data.disciplinas.length, 6);
    assert.equal(data.municipios.length, 7);
    assert.equal(data.categorias.length, 4);
    assert.equal(data.ramas.length, 3);

    for (const lista of Object.values(data)) {
      for (const item of lista) {
        assert.equal(typeof item.value, 'string');
        assert.equal(typeof item.label, 'string');
        assert.ok(item.value.length > 0);
        assert.ok(item.label.length > 0);
      }
    }

    assert.deepEqual(
      data.municipios.find((m) => m.value === 'gomez_palacio'),
      { value: 'gomez_palacio', label: 'Gómez Palacio' }
    );
    assert.deepEqual(
      data.municipios.find((m) => m.value === 'francisco_i_madero'),
      { value: 'francisco_i_madero', label: 'Francisco I. Madero' }
    );
    assert.deepEqual(
      data.disciplinas.find((d) => d.value === 'futbol_rapido'),
      { value: 'futbol_rapido', label: 'Fútbol rápido' }
    );
  });
});
