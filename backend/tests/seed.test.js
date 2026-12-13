import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import app from '../src/app.js';
import {
  CATEGORIAS,
  DISCIPLINAS,
  MUNICIPIOS,
  RAMAS,
} from '../src/config/catalogos.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import Equipo from '../src/models/Equipo.js';
import Usuario from '../src/models/Usuario.js';
import { SEED_EQUIPOS, runSeed } from '../src/seed.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/club_deportivo_test';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const POSTMAN_DIR = path.resolve(__dirname, '../../docs/postman');

describe('Script seed lagunero (BE-11)', () => {
  before(async () => {
    await connectDB(TEST_MONGODB_URI);
    await Promise.all([Equipo.deleteMany({}), Usuario.deleteMany({})]);
  });

  beforeEach(async () => {
    await Promise.all([Equipo.deleteMany({}), Usuario.deleteMany({})]);
  });

  afterEach(async () => {
    await Promise.all([Equipo.deleteMany({}), Usuario.deleteMany({})]);
  });

  after(async () => {
    await disconnectDB();
  });

  it('rechaza con error claro cuando falta alguna variable de entorno requerida', async () => {
    await assert.rejects(
      () =>
        runSeed({
          mongoUri: TEST_MONGODB_URI,
          adminEmail: 'admin@clublaguna.mx',
          adminPassword: '',
          userEmail: 'usuario@clublaguna.mx',
          userPassword: 'userPass123',
        }),
      /SEED_ADMIN_PASSWORD/
    );
  });

  it('siembra 1 admin, 1 usuario y 18 equipos laguneros cubriendo todos los catálogos y login real', async () => {
    const result = await runSeed({
      mongoUri: TEST_MONGODB_URI,
      adminEmail: 'admin@clublaguna.mx',
      adminPassword: 'AdminSeedPass123',
      userEmail: 'usuario@clublaguna.mx',
      userPassword: 'UserSeedPass123',
    });

    assert.equal(result.admin.rol, 'admin');
    assert.equal(result.usuario.rol, 'usuario');
    assert.equal(result.equiposCreados, 18);
    assert.equal(result.equiposExistentes, 0);
    assert.ok(SEED_EQUIPOS.length >= 15);

    const equipos = await Equipo.find();
    assert.equal(equipos.length, 18);

    const disciplinas = new Set(equipos.map((e) => e.disciplina));
    const municipios = new Set(equipos.map((e) => e.municipio));
    const categorias = new Set(equipos.map((e) => e.categoria));
    const ramas = new Set(equipos.map((e) => e.rama));

    for (const d of DISCIPLINAS) assert.ok(disciplinas.has(d), `Falta disciplina ${d}`);
    for (const m of MUNICIPIOS) assert.ok(municipios.has(m), `Falta municipio ${m}`);
    for (const c of CATEGORIAS) assert.ok(categorias.has(c), `Falta categoria ${c}`);
    for (const r of RAMAS) assert.ok(ramas.has(r), `Falta rama ${r}`);

    assert.ok(equipos.some((e) => e.buscaJugadores === true));
    assert.ok(equipos.some((e) => e.buscaJugadores === false));

    const loginAdmin = await request(app).post('/api/auth/login').send({
      email: 'admin@clublaguna.mx',
      password: 'AdminSeedPass123',
    });
    assert.equal(loginAdmin.status, 200);
    assert.equal(loginAdmin.body.usuario.rol, 'admin');

    const loginUser = await request(app).post('/api/auth/login').send({
      email: 'usuario@clublaguna.mx',
      password: 'UserSeedPass123',
    });
    assert.equal(loginUser.status, 200);
    assert.equal(loginUser.body.usuario.rol, 'usuario');
  });

  it('es idempotente al ejecutarse dos veces seguidas', async () => {
    const opts = {
      mongoUri: TEST_MONGODB_URI,
      adminEmail: 'admin@clublaguna.mx',
      adminPassword: 'AdminSeedPass123',
      userEmail: 'usuario@clublaguna.mx',
      userPassword: 'UserSeedPass123',
    };

    const primera = await runSeed(opts);
    const segunda = await runSeed(opts);

    assert.equal(primera.equiposCreados, 18);
    assert.equal(segunda.equiposCreados, 0);
    assert.equal(segunda.equiposExistentes, 18);
    assert.equal(await Usuario.countDocuments(), 2);
    assert.equal(await Equipo.countDocuments(), 18);
  });
});

describe('Colección y ambientes Postman (BE-12)', () => {
  it('incluye colección v2.1 válida con {{baseUrl}}, todos los endpoints y sin contraseñas hardcodeadas', async () => {
    const collection = JSON.parse(
      await fs.readFile(
        path.join(POSTMAN_DIR, 'club-deportivo-laguna.postman_collection.json'),
        'utf8'
      )
    );
    const localEnv = JSON.parse(
      await fs.readFile(
        path.join(POSTMAN_DIR, 'local.postman_environment.json'),
        'utf8'
      )
    );
    const ociEnv = JSON.parse(
      await fs.readFile(
        path.join(POSTMAN_DIR, 'oci.postman_environment.json'),
        'utf8'
      )
    );

    assert.match(collection.info.schema, /v2\.1\.0\/collection\.json$/);
    const hasBaseUrlVar = collection.variable.some((v) => v.key === 'baseUrl');
    assert.ok(hasBaseUrlVar);

    const requests = collection.item.flatMap((folder) => folder.item);
    assert.ok(requests.length >= 15);

    for (const item of requests) {
      assert.ok(
        item.request.url.raw.startsWith('{{baseUrl}}/'),
        `Falta {{baseUrl}} en ${item.name}`
      );
    }

    const routes = requests.map(
      (i) => `${i.request.method} ${i.request.url.raw.split('?')[0]}`
    );
    for (const expected of [
      'GET {{baseUrl}}/health',
      'GET {{baseUrl}}/catalogos',
      'POST {{baseUrl}}/auth/registro',
      'POST {{baseUrl}}/auth/login',
      'GET {{baseUrl}}/auth/me',
      'GET {{baseUrl}}/equipos',
      'POST {{baseUrl}}/equipos',
      'GET {{baseUrl}}/equipos/{{equipoId}}',
      'PUT {{baseUrl}}/equipos/{{equipoId}}',
      'DELETE {{baseUrl}}/equipos/{{equipoId}}',
    ]) {
      assert.ok(routes.includes(expected), `Falta endpoint ${expected} en Postman`);
    }

    assert.equal(
      localEnv.values.find((v) => v.key === 'baseUrl')?.value,
      'http://localhost:4000/api'
    );
    assert.equal(
      ociEnv.values.find((v) => v.key === 'baseUrl')?.value,
      'http://129.80.242.131/api'
    );

    for (const source of [collection.variable, localEnv.values, ociEnv.values]) {
      for (const secretKey of ['adminPassword', 'userPassword', 'token', 'adminToken']) {
        const entry = source.find((v) => v.key === secretKey);
        assert.equal(entry?.value, '', `${secretKey} debe ir vacío en el repo`);
      }
    }
  });
});
