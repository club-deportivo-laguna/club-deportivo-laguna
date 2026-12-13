import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app.js';
import Usuario from '../src/models/Usuario.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/club_deportivo_test';

describe('Auth: Usuario, registro, login y /me (BE-08, BE-10)', () => {
  before(async () => {
    await connectDB(TEST_MONGODB_URI);
    await Usuario.deleteMany({});
  });

  beforeEach(async () => {
    await Usuario.deleteMany({});
  });

  afterEach(async () => {
    await Usuario.deleteMany({});
  });

  after(async () => {
    await disconnectDB();
  });

  it('POST /api/auth/registro crea usuario con hash bcrypt, fuerza rol=usuario y devuelve token', async () => {
    const res = await request(app).post('/api/auth/registro').send({
      nombre: 'Ana García',
      email: 'ANA@Correo.com',
      password: 'password123',
      rol: 'admin',
    });

    assert.equal(res.status, 201);
    assert.equal(typeof res.body.token, 'string');
    assert.ok(res.body.token.length > 20);
    assert.deepEqual(res.body.usuario, {
      id: res.body.usuario.id,
      nombre: 'Ana García',
      email: 'ana@correo.com',
      rol: 'usuario',
    });
    assert.equal(res.body.usuario.password, undefined);

    const enDb = await Usuario.findById(res.body.usuario.id).select('+password');
    assert.ok(enDb);
    assert.notEqual(enDb.password, 'password123');
    assert.match(enDb.password, /^\$2[aby]\$/);
    assert.equal(enDb.rol, 'usuario');
  });

  it('POST /api/auth/registro rechaza email duplicado (case-insensitive) con 409', async () => {
    await Usuario.create({
      nombre: 'Ana',
      email: 'ana@correo.com',
      password: 'password123',
    });

    const res = await request(app).post('/api/auth/registro').send({
      nombre: 'Otra Ana',
      email: 'ANA@CORREO.COM',
      password: 'password123',
    });

    assert.equal(res.status, 409);
    assert.ok(res.body.error?.message);
  });

  it('POST /api/auth/registro rechaza datos inválidos con 400 y details', async () => {
    const res = await request(app).post('/api/auth/registro').send({
      nombre: 'A',
      email: 'no-es-email',
      password: '123',
    });

    assert.equal(res.status, 400);
    assert.ok(res.body.error?.details?.nombre);
    assert.ok(res.body.error?.details?.email);
    assert.ok(res.body.error?.details?.password);
  });

  it('POST /api/auth/login autentica con credenciales válidas y devuelve token + usuario sin password', async () => {
    await Usuario.create({
      nombre: 'Luis Admin',
      email: 'luis@clublaguna.mx',
      password: 'secreto123',
      rol: 'admin',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'LUIS@clublaguna.mx',
      password: 'secreto123',
    });

    assert.equal(res.status, 200);
    assert.equal(typeof res.body.token, 'string');
    assert.deepEqual(res.body.usuario, {
      id: res.body.usuario.id,
      nombre: 'Luis Admin',
      email: 'luis@clublaguna.mx',
      rol: 'admin',
    });
    assert.equal(res.body.usuario.password, undefined);
  });

  it('POST /api/auth/login rechaza contraseña incorrecta o correo inexistente con 401 y faltantes con 400', async () => {
    await Usuario.create({
      nombre: 'Ana',
      email: 'ana@correo.com',
      password: 'password123',
    });

    const malaPass = await request(app).post('/api/auth/login').send({
      email: 'ana@correo.com',
      password: 'incorrecta',
    });
    assert.equal(malaPass.status, 401);

    const noExiste = await request(app).post('/api/auth/login').send({
      email: 'nadie@correo.com',
      password: 'password123',
    });
    assert.equal(noExiste.status, 401);

    const faltantes = await request(app).post('/api/auth/login').send({});
    assert.equal(faltantes.status, 400);
    assert.ok(faltantes.body.error?.details?.email);
    assert.ok(faltantes.body.error?.details?.password);
  });

  it('GET /api/auth/me devuelve usuario con token válido y 401 sin token, inválido o expirado', async () => {
    const registro = await request(app).post('/api/auth/registro').send({
      nombre: 'Ana',
      email: 'ana@correo.com',
      password: 'password123',
    });

    const okRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${registro.body.token}`);
    assert.equal(okRes.status, 200);
    assert.deepEqual(okRes.body, { usuario: registro.body.usuario });

    const sinToken = await request(app).get('/api/auth/me');
    assert.equal(sinToken.status, 401);

    const tokenInvalido = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token.falso.123');
    assert.equal(tokenInvalido.status, 401);

    const tokenExpirado = jwt.sign(
      { sub: registro.body.usuario.id, rol: 'usuario' },
      process.env.JWT_SECRET,
      { expiresIn: -1 }
    );
    const expiradoRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenExpirado}`);
    assert.equal(expiradoRes.status, 401);
  });
});
