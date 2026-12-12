import { after, afterEach, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Equipo from '../src/models/Equipo.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/club_deportivo_test';

const validEquipoData = (overrides = {}) => ({
  nombre: 'Halcones de Lerdo',
  disciplina: 'futbol',
  municipio: 'lerdo',
  categoria: 'juvenil',
  rama: 'varonil',
  sede: 'Unidad Deportiva Lerdo',
  ...overrides,
});

describe('Modelo Equipo y validaciones (BE-03)', () => {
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

  it('persiste un equipo válido con solo campos obligatorios y aplica trim y timestamps', async () => {
    const creado = await Equipo.create(
      validEquipoData({
        nombre: '  Halcones de Lerdo  ',
        sede: '  Unidad Deportiva Lerdo  ',
      })
    );

    const encontrado = await Equipo.findById(creado._id);
    assert.ok(encontrado);
    assert.equal(encontrado.nombre, 'Halcones de Lerdo');
    assert.equal(encontrado.sede, 'Unidad Deportiva Lerdo');
    assert.equal(encontrado.buscaJugadores, false);
    assert.equal(encontrado.creadoPor, null);
    assert.ok(encontrado.createdAt instanceof Date);
    assert.ok(encontrado.updatedAt instanceof Date);
  });

  it('persiste un equipo válido con todos los campos opcionales y creadoPor', async () => {
    const userId = new mongoose.Types.ObjectId();
    const currentYear = new Date().getFullYear();

    const creado = await Equipo.create(
      validEquipoData({
        disciplina: 'basquetbol',
        municipio: 'gomez_palacio',
        categoria: 'libre',
        rama: 'femenil',
        entrenador: 'Carlos Mendoza',
        telefono: '8711234567',
        integrantes: 15,
        fundadoEn: currentYear,
        descripcion: 'Equipo de liga municipal nocturna.',
        buscaJugadores: true,
        creadoPor: userId,
      })
    );

    assert.equal(creado.entrenador, 'Carlos Mendoza');
    assert.equal(creado.telefono, '8711234567');
    assert.equal(creado.integrantes, 15);
    assert.equal(creado.fundadoEn, currentYear);
    assert.equal(creado.descripcion, 'Equipo de liga municipal nocturna.');
    assert.equal(creado.buscaJugadores, true);
    assert.equal(creado.creadoPor.toString(), userId.toString());
  });

  it('normaliza cadenas opcionales vacías o con espacios a undefined sin fallar', async () => {
    const creado = await Equipo.create(
      validEquipoData({
        entrenador: '   ',
        telefono: '',
        descripcion: '  ',
      })
    );

    assert.equal(creado.entrenador, undefined);
    assert.equal(creado.telefono, undefined);
    assert.equal(creado.descripcion, undefined);
  });

  it('rechaza cuando faltan todos los campos obligatorios con detalle por campo', async () => {
    const equipoVacio = new Equipo({});

    await assert.rejects(
      () => equipoVacio.validate(),
      (err) => {
        assert.equal(err.name, 'ValidationError');
        for (const campo of [
          'nombre',
          'disciplina',
          'municipio',
          'categoria',
          'rama',
          'sede',
        ]) {
          assert.ok(err.errors[campo], `Debe reportar error en ${campo}`);
        }
        return true;
      }
    );
  });

  it('rechaza valores fuera de catálogo en disciplina, municipio, categoria y rama', async () => {
    const invalido = new Equipo(
      validEquipoData({
        disciplina: 'tenis',
        municipio: 'saltillo',
        categoria: 'master',
        rama: 'unisex',
      })
    );

    await assert.rejects(
      () => invalido.validate(),
      (err) => {
        assert.equal(err.name, 'ValidationError');
        assert.ok(err.errors.disciplina);
        assert.ok(err.errors.municipio);
        assert.ok(err.errors.categoria);
        assert.ok(err.errors.rama);
        return true;
      }
    );
  });

  it('valida longitudes mínima y máxima en nombre, sede, entrenador y descripcion', async () => {
    const muyCorto = new Equipo(
      validEquipoData({
        nombre: 'AB',
        sede: 'UD',
      })
    );
    await assert.rejects(
      () => muyCorto.validate(),
      (err) => {
        assert.ok(err.errors.nombre);
        assert.ok(err.errors.sede);
        return true;
      }
    );

    const muyLargo = new Equipo(
      validEquipoData({
        nombre: 'a'.repeat(81),
        sede: 'b'.repeat(101),
        entrenador: 'c'.repeat(81),
        descripcion: 'd'.repeat(501),
      })
    );
    await assert.rejects(
      () => muyLargo.validate(),
      (err) => {
        assert.ok(err.errors.nombre);
        assert.ok(err.errors.sede);
        assert.ok(err.errors.entrenador);
        assert.ok(err.errors.descripcion);
        return true;
      }
    );
  });

  it('valida telefono estrictamente a 10 dígitos numéricos', async () => {
    for (const telInvalido of ['12345', '87112345678', '871-123-45', 'abcdefghij']) {
      const equipo = new Equipo(validEquipoData({ telefono: telInvalido }));
      await assert.rejects(
        () => equipo.validate(),
        (err) => {
          assert.ok(err.errors.telefono, `Debe rechazar teléfono "${telInvalido}"`);
          return true;
        }
      );
    }
  });

  it('valida integrantes como entero entre 5 y 40', async () => {
    for (const valido of [5, 40]) {
      const equipo = new Equipo(validEquipoData({ integrantes: valido }));
      await equipo.validate();
    }

    for (const invalido of [4, 41, 12.5]) {
      const equipo = new Equipo(validEquipoData({ integrantes: invalido }));
      await assert.rejects(
        () => equipo.validate(),
        (err) => {
          assert.ok(err.errors.integrantes, `Debe rechazar integrantes=${invalido}`);
          return true;
        }
      );
    }
  });

  it('valida fundadoEn como entero entre 1950 y el año actual', async () => {
    const currentYear = new Date().getFullYear();

    for (const valido of [1950, currentYear]) {
      const equipo = new Equipo(validEquipoData({ fundadoEn: valido }));
      await equipo.validate();
    }

    for (const invalido of [1949, currentYear + 1, 2005.5]) {
      const equipo = new Equipo(validEquipoData({ fundadoEn: invalido }));
      await assert.rejects(
        () => equipo.validate(),
        (err) => {
          assert.ok(err.errors.fundadoEn, `Debe rechazar fundadoEn=${invalido}`);
          return true;
        }
      );
    }
  });
});
