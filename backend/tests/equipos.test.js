import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import Equipo from '../src/models/Equipo.js';
import Usuario from '../src/models/Usuario.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { signToken } from '../src/utils/jwt.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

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

describe('CRUD y RBAC /api/equipos (BE-04, BE-09 + buscaJugadores)', () => {
  let usuario;
  let otroUsuario;
  let admin;
  let tokenUsuario;
  let tokenOtro;
  let tokenAdmin;

  before(async () => {
    await connectDB(TEST_MONGODB_URI);
    await Promise.all([Equipo.deleteMany({}), Usuario.deleteMany({})]);
  });

  beforeEach(async () => {
    await Promise.all([Equipo.deleteMany({}), Usuario.deleteMany({})]);

    usuario = await Usuario.create({
      nombre: 'Ana Usuario',
      email: 'ana@clublaguna.mx',
      password: 'password123',
      rol: 'usuario',
    });
    otroUsuario = await Usuario.create({
      nombre: 'Beto Otro',
      email: 'beto@clublaguna.mx',
      password: 'password123',
      rol: 'usuario',
    });
    admin = await Usuario.create({
      nombre: 'Admin Club',
      email: 'admin@clublaguna.mx',
      password: 'password123',
      rol: 'admin',
    });

    tokenUsuario = signToken(usuario);
    tokenOtro = signToken(otroUsuario);
    tokenAdmin = signToken(admin);
  });

  afterEach(async () => {
    await Promise.all([Equipo.deleteMany({}), Usuario.deleteMany({})]);
  });

  after(async () => {
    await disconnectDB();
  });

  it('GET /api/equipos es público y devuelve lista vacía cuando no hay registros', async () => {
    const res = await request(app).get('/api/equipos');

    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { data: [], total: 0 });
  });

  it('POST /api/equipos exige token (401) y con token asigna creadoPor al usuario autenticado', async () => {
    const sinToken = await request(app).post('/api/equipos').send(validPayload());
    assert.equal(sinToken.status, 401);

    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .post('/api/equipos')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send(
        validPayload({
          _id: fakeId,
          creadoPor: otroUsuario._id.toString(),
        })
      );

    assert.equal(res.status, 201);
    assert.equal(res.body.data.nombre, 'Guerreros de Torreón');
    assert.equal(res.body.data.buscaJugadores, false);
    assert.notEqual(res.body.data._id, fakeId);
    assert.equal(res.body.data.creadoPor, usuario._id.toString());
  });

  it('POST /api/equipos persiste buscaJugadores=true y responde 400 con error.details si es inválido', async () => {
    const okRes = await request(app)
      .post('/api/equipos')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send(validPayload({ buscaJugadores: true }));

    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.data.buscaJugadores, true);

    const badRes = await request(app)
      .post('/api/equipos')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({
        nombre: 'AB',
        disciplina: 'natacion',
      });

    assert.equal(badRes.status, 400);
    assert.ok(badRes.body.error?.message);
    assert.ok(badRes.body.error?.details?.nombre);
    assert.ok(badRes.body.error?.details?.disciplina);
    assert.ok(badRes.body.error?.details?.municipio);
    assert.ok(badRes.body.error?.details?.sede);
  });

  it('GET /api/equipos devuelve los equipos ordenados del más reciente al más antiguo y total exacto', async () => {
    const primero = await Equipo.create(
      validPayload({
        nombre: 'Primero Viejo',
        creadoPor: usuario._id,
        createdAt: new Date('2026-12-01T10:00:00Z'),
      })
    );
    const segundo = await Equipo.create(
      validPayload({
        nombre: 'Segundo Reciente',
        creadoPor: usuario._id,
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

  it('GET /api/equipos/:id es público, popula creadoPor {_id, nombre} y responde 400/404', async () => {
    const creado = await Equipo.create(
      validPayload({ creadoPor: usuario._id })
    );

    const okRes = await request(app).get(`/api/equipos/${creado._id}`);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.data._id, creado._id.toString());
    assert.deepEqual(okRes.body.data.creadoPor, {
      _id: usuario._id.toString(),
      nombre: 'Ana Usuario',
    });

    const badIdRes = await request(app).get('/api/equipos/no-es-objectid');
    assert.equal(badIdRes.status, 400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app).get(`/api/equipos/${missingId}`);
    assert.equal(notFoundRes.status, 404);
  });

  it('PUT /api/equipos/:id exige auth (401), permite solo creador o admin (403 a otros) y valida', async () => {
    const creado = await Equipo.create(
      validPayload({ buscaJugadores: false, creadoPor: usuario._id })
    );

    const sinToken = await request(app)
      .put(`/api/equipos/${creado._id}`)
      .send({ nombre: 'Sin Token' });
    assert.equal(sinToken.status, 401);

    const otroRes = await request(app)
      .put(`/api/equipos/${creado._id}`)
      .set('Authorization', `Bearer ${tokenOtro}`)
      .send({ nombre: 'Intento Ajeno' });
    assert.equal(otroRes.status, 403);

    const creadorRes = await request(app)
      .put(`/api/equipos/${creado._id}`)
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({
        nombre: 'Guerreros Laguna FC',
        buscaJugadores: true,
        creadoPor: otroUsuario._id.toString(),
      });
    assert.equal(creadorRes.status, 200);
    assert.equal(creadorRes.body.data.nombre, 'Guerreros Laguna FC');
    assert.equal(creadorRes.body.data.buscaJugadores, true);
    assert.equal(creadorRes.body.data.creadoPor, usuario._id.toString());

    const adminRes = await request(app)
      .put(`/api/equipos/${creado._id}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ nombre: 'Editado por Admin' });
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.body.data.nombre, 'Editado por Admin');

    const invalidRes = await request(app)
      .put(`/api/equipos/${creado._id}`)
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({ telefono: '123' });
    assert.equal(invalidRes.status, 400);
    assert.ok(invalidRes.body.error?.details?.telefono);

    const badIdRes = await request(app)
      .put('/api/equipos/id-invalido')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({ nombre: 'Otro Nombre' });
    assert.equal(badIdRes.status, 400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app)
      .put(`/api/equipos/${missingId}`)
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({ nombre: 'Otro Nombre' });
    assert.equal(notFoundRes.status, 404);
  });

  it('DELETE /api/equipos/:id exige auth (401), solo admin (403 a usuario) y responde 200/400/404', async () => {
    const creado = await Equipo.create(
      validPayload({ creadoPor: usuario._id })
    );

    const sinToken = await request(app).delete(`/api/equipos/${creado._id}`);
    assert.equal(sinToken.status, 401);

    const userRes = await request(app)
      .delete(`/api/equipos/${creado._id}`)
      .set('Authorization', `Bearer ${tokenUsuario}`);
    assert.equal(userRes.status, 403);

    const delRes = await request(app)
      .delete(`/api/equipos/${creado._id}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    assert.equal(delRes.status, 200);
    assert.deepEqual(delRes.body, { message: 'Equipo eliminado' });

    const getAfter = await request(app).get(`/api/equipos/${creado._id}`);
    assert.equal(getAfter.status, 404);

    const badIdRes = await request(app)
      .delete('/api/equipos/id-invalido')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    assert.equal(badIdRes.status, 400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app)
      .delete(`/api/equipos/${missingId}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    assert.equal(notFoundRes.status, 404);
  });
});
