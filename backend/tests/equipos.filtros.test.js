import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import Equipo from '../src/models/Equipo.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/club_deportivo_test';

const SEED_EQUIPOS = [
  {
    nombre: 'Santos Juvenil Torreón',
    disciplina: 'futbol',
    municipio: 'torreon',
    categoria: 'juvenil',
    rama: 'varonil',
    sede: 'Unidad Deportiva Torreón',
    buscaJugadores: true,
    createdAt: new Date('2026-12-01T10:00:00Z'),
  },
  {
    nombre: 'Halcones de Lerdo',
    disciplina: 'futbol',
    municipio: 'lerdo',
    categoria: 'libre',
    rama: 'varonil',
    sede: 'Unidad Deportiva Lerdo',
    buscaJugadores: false,
    createdAt: new Date('2026-12-02T10:00:00Z'),
  },
  {
    nombre: 'Panteras Básquet Gómez',
    disciplina: 'basquetbol',
    municipio: 'gomez_palacio',
    categoria: 'juvenil',
    rama: 'femenil',
    sede: 'Gimnasio Centenario',
    buscaJugadores: true,
    createdAt: new Date('2026-12-03T10:00:00Z'),
  },
  {
    nombre: 'Guerreras del Tec',
    disciplina: 'voleibol',
    municipio: 'torreon',
    categoria: 'libre',
    rama: 'femenil',
    sede: 'Gimnasio del ITL',
    buscaJugadores: false,
    createdAt: new Date('2026-12-04T10:00:00Z'),
  },
  {
    nombre: 'Club Santos Femenil',
    disciplina: 'futbol',
    municipio: 'torreon',
    categoria: 'libre',
    rama: 'femenil',
    sede: 'Territorio Santos Modelo',
    buscaJugadores: true,
    createdAt: new Date('2026-12-05T10:00:00Z'),
  },
];

describe('Filtros GET /api/equipos (BE-05)', () => {
  before(async () => {
    await connectDB(TEST_MONGODB_URI);
    await Equipo.deleteMany({});
  });

  beforeEach(async () => {
    await Equipo.deleteMany({});
    await Equipo.insertMany(SEED_EQUIPOS);
  });

  afterEach(async () => {
    await Equipo.deleteMany({});
  });

  after(async () => {
    await disconnectDB();
  });

  it('filtra por disciplina, municipio, categoria y rama individualmente', async () => {
    const porDisciplina = await request(app).get('/api/equipos?disciplina=futbol');
    assert.equal(porDisciplina.status, 200);
    assert.equal(porDisciplina.body.total, 3);

    const porMunicipio = await request(app).get('/api/equipos?municipio=gomez_palacio');
    assert.equal(porMunicipio.status, 200);
    assert.equal(porMunicipio.body.total, 1);
    assert.equal(porMunicipio.body.data[0].nombre, 'Panteras Básquet Gómez');

    const porCategoria = await request(app).get('/api/equipos?categoria=juvenil');
    assert.equal(porCategoria.status, 200);
    assert.equal(porCategoria.body.total, 2);

    const porRama = await request(app).get('/api/equipos?rama=femenil');
    assert.equal(porRama.status, 200);
    assert.equal(porRama.body.total, 3);
  });

  it('filtra por q en nombre sin distinguir mayúsculas y escapa metacaracteres regex', async () => {
    const res = await request(app).get('/api/equipos?q=SANTOS');
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 2);
    assert.deepEqual(
      res.body.data.map((e) => e.nombre),
      ['Club Santos Femenil', 'Santos Juvenil Torreón']
    );

    const regexChars = await request(app)
      .get('/api/equipos')
      .query({ q: 'club(1)+[test]' });
    assert.equal(regexChars.status, 200);
    assert.deepEqual(regexChars.body, { data: [], total: 0 });
  });

  it('filtra por buscaJugadores únicamente cuando viene true', async () => {
    const soloTrue = await request(app).get('/api/equipos?buscaJugadores=true');
    assert.equal(soloTrue.status, 200);
    assert.equal(soloTrue.body.total, 3);
    assert.ok(soloTrue.body.data.every((e) => e.buscaJugadores === true));

    const conFalse = await request(app).get('/api/equipos?buscaJugadores=false');
    assert.equal(conFalse.status, 200);
    assert.equal(conFalse.body.total, 5);

    const vacio = await request(app).get('/api/equipos?buscaJugadores=');
    assert.equal(vacio.status, 200);
    assert.equal(vacio.body.total, 5);
  });

  it('combina múltiples filtros con lógica AND y mantiene orden más reciente primero', async () => {
    const res = await request(app).get(
      '/api/equipos?disciplina=futbol&municipio=torreon&buscaJugadores=true&q=santos'
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.total, 2);
    assert.deepEqual(
      res.body.data.map((e) => e.nombre),
      ['Club Santos Femenil', 'Santos Juvenil Torreón']
    );

    const exacto = await request(app).get(
      '/api/equipos?disciplina=futbol&municipio=torreon&rama=femenil&buscaJugadores=true'
    );
    assert.equal(exacto.status, 200);
    assert.equal(exacto.body.total, 1);
    assert.equal(exacto.body.data[0].nombre, 'Club Santos Femenil');
  });

  it('ignora parámetros vacíos o con solo espacios', async () => {
    const res = await request(app).get('/api/equipos?disciplina=&municipio=%20&q=%20');

    assert.equal(res.status, 200);
    assert.equal(res.body.total, 5);
    assert.equal(res.body.data[0].nombre, 'Club Santos Femenil');
  });
});
