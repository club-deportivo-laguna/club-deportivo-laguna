import { after, afterEach, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import Equipo from '../src/models/Equipo.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/club_deportivo_test';

const validPayload = (overrides = {}) => ({
  nombre: 'Guerreros de Torreón',
  disciplina: 'futbol',
  municipio: 'torreon',
  categoria: 'libre',
  rama: 'varonil',
  sede: 'Unidad Deportiva Torreón',
  ...overrides,
});

describe('CRUD /api/equipos (BE-04 + buscaJugadores)', () => {
  before(async () => {
    await connectDB(TEST_MONGODB_URI);
    await Equipo.deleteMany({});
  });

  afterEach(async () => {
    await Equipo.deleteMany({});
  });

  after(async () => {
    await disconnectDB();
  });

  it('GET /api/equipos devuelve lista vacía cuando no hay registros', async () => {
    const res = await request(app).get('/api/equipos');

    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { data: [], total: 0 });
  });

  it('POST /api/equipos crea un equipo con buscaJugadores=false por defecto e ignora _id/creadoPor inyectados', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const fakeUser = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post('/api/equipos')
      .send(
        validPayload({
          _id: fakeId,
          creadoPor: fakeUser,
        })
      );

    assert.equal(res.status, 201);
    assert.equal(res.body.data.nombre, 'Guerreros de Torreón');
    assert.equal(res.body.data.buscaJugadores, false);
    assert.notEqual(res.body.data._id, fakeId);
    assert.equal(res.body.data.creadoPor, null);
  });

  it('POST /api/equipos persiste buscaJugadores=true cuando se envía', async () => {
    const res = await request(app)
      .post('/api/equipos')
      .send(validPayload({ buscaJugadores: true }));

    assert.equal(res.status, 201);
    assert.equal(res.body.data.buscaJugadores, true);
  });

  it('POST /api/equipos responde 400 con error.details cuando el payload es inválido', async () => {
    const res = await request(app)
      .post('/api/equipos')
      .send({
        nombre: 'AB',
        disciplina: 'natacion',
      });

    assert.equal(res.status, 400);
    assert.ok(res.body.error?.message);
    assert.ok(res.body.error?.details?.nombre);
    assert.ok(res.body.error?.details?.disciplina);
    assert.ok(res.body.error?.details?.municipio);
    assert.ok(res.body.error?.details?.sede);
  });

  it('GET /api/equipos devuelve los equipos ordenados del más reciente al más antiguo y total exacto', async () => {
    const primero = await Equipo.create(
      validPayload({
        nombre: 'Primero Viejo',
        createdAt: new Date('2026-12-01T10:00:00Z'),
      })
    );
    const segundo = await Equipo.create(
      validPayload({
        nombre: 'Segundo Reciente',
        createdAt: new Date('2026-12-02T10:00:00Z'),
      })
    );

    const res = await request(app).get('/api/equipos');

    assert.equal(res.status, 200);
    assert.equal(res.body.total, 2);
    assert.equal(res.body.data.length, 2);
    assert.equal(res.body.data[0]._id, segundo._id.toString());
    assert.equal(res.body.data[1]._id, primero._id.toString());
  });

  it('GET /api/equipos/:id devuelve detalle (200), 400 con ID inválido y 404 si no existe', async () => {
    const creado = await Equipo.create(validPayload());

    const okRes = await request(app).get(`/api/equipos/${creado._id}`);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.data._id, creado._id.toString());
    assert.equal(okRes.body.data.nombre, 'Guerreros de Torreón');

    const badIdRes = await request(app).get('/api/equipos/no-es-objectid');
    assert.equal(badIdRes.status, 400);
    assert.ok(badIdRes.body.error?.message);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app).get(`/api/equipos/${missingId}`);
    assert.equal(notFoundRes.status, 404);
    assert.ok(notFoundRes.body.error?.message);
  });

  it('PUT /api/equipos/:id actualiza campos y buscaJugadores, ignora creadoPor y valida', async () => {
    const creado = await Equipo.create(validPayload({ buscaJugadores: false }));
    const fakeUser = new mongoose.Types.ObjectId().toString();

    const okRes = await request(app)
      .put(`/api/equipos/${creado._id}`)
      .send({
        nombre: 'Guerreros Laguna FC',
        buscaJugadores: true,
        creadoPor: fakeUser,
      });

    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.data.nombre, 'Guerreros Laguna FC');
    assert.equal(okRes.body.data.buscaJugadores, true);
    assert.equal(okRes.body.data.creadoPor, null);

    const invalidRes = await request(app)
      .put(`/api/equipos/${creado._id}`)
      .send({ telefono: '123' });
    assert.equal(invalidRes.status, 400);
    assert.ok(invalidRes.body.error?.details?.telefono);

    const badIdRes = await request(app)
      .put('/api/equipos/id-invalido')
      .send({ nombre: 'Otro Nombre' });
    assert.equal(badIdRes.status, 400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app)
      .put(`/api/equipos/${missingId}`)
      .send({ nombre: 'Otro Nombre' });
    assert.equal(notFoundRes.status, 404);
  });

  it('DELETE /api/equipos/:id elimina un equipo (200) y responde 400/404 en IDs inválidos o inexistentes', async () => {
    const creado = await Equipo.create(validPayload());

    const delRes = await request(app).delete(`/api/equipos/${creado._id}`);
    assert.equal(delRes.status, 200);
    assert.deepEqual(delRes.body, { message: 'Equipo eliminado' });

    const getAfter = await request(app).get(`/api/equipos/${creado._id}`);
    assert.equal(getAfter.status, 404);

    const badIdRes = await request(app).delete('/api/equipos/id-invalido');
    assert.equal(badIdRes.status, 400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app).delete(`/api/equipos/${missingId}`);
    assert.equal(notFoundRes.status, 404);
  });
});
