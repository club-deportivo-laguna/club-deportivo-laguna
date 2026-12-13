import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './config/db.js';
import Equipo from './models/Equipo.js';
import Usuario, { formatUsuario } from './models/Usuario.js';

export const SEED_EQUIPOS = [
  {
    nombre: 'Santos Juvenil Torreón',
    disciplina: 'futbol',
    municipio: 'torreon',
    categoria: 'juvenil',
    rama: 'varonil',
    sede: 'Territorio Santos Modelo',
    entrenador: 'Roberto Chávez',
    telefono: '8711012233',
    integrantes: 22,
    fundadoEn: 2012,
    descripcion: 'Academia formativa de fútbol 11 en la liga juvenil lagunera.',
    buscaJugadores: true,
    owner: 'admin',
  },
  {
    nombre: 'Guerreras del ITL',
    disciplina: 'voleibol',
    municipio: 'torreon',
    categoria: 'libre',
    rama: 'femenil',
    sede: 'Gimnasio del Tecnológico de la Laguna',
    entrenador: 'Martha Saldívar',
    telefono: '8712345678',
    integrantes: 14,
    fundadoEn: 2016,
    descripcion: 'Selección femenil de voleibol de sala de la Comarca Lagunera.',
    buscaJugadores: true,
    owner: 'usuario',
  },
  {
    nombre: 'Algodoneros del Revolución',
    disciplina: 'beisbol',
    municipio: 'torreon',
    categoria: 'veteranos',
    rama: 'varonil',
    sede: 'Estadio Revolución',
    entrenador: 'Jesús Montelongo',
    telefono: '8713124590',
    integrantes: 24,
    fundadoEn: 1998,
    descripcion: 'Novena tradicional de béisbol dominical en Torreón.',
    buscaJugadores: false,
    owner: 'admin',
  },
  {
    nombre: 'Coyotes Básquet Gómez',
    disciplina: 'basquetbol',
    municipio: 'gomez_palacio',
    categoria: 'juvenil',
    rama: 'varonil',
    sede: 'Gimnasio Centenario',
    entrenador: 'Héctor Villa',
    telefono: '8714456677',
    integrantes: 15,
    fundadoEn: 2014,
    descripcion: 'Club juvenil de baloncesto participante en la liga de Durango.',
    buscaJugadores: true,
    owner: 'usuario',
  },
  {
    nombre: 'Panteras de Gómez Palacio',
    disciplina: 'futbol_rapido',
    municipio: 'gomez_palacio',
    categoria: 'libre',
    rama: 'femenil',
    sede: 'Parque Morelos',
    entrenador: 'Sofía Barraza',
    telefono: '8715567788',
    integrantes: 12,
    fundadoEn: 2019,
    descripcion: 'Equipo de fútbol rápido en torneo nocturno de Parque Morelos.',
    buscaJugadores: false,
    owner: 'admin',
  },
  {
    nombre: 'Halcones de Lerdo',
    disciplina: 'futbol',
    municipio: 'lerdo',
    categoria: 'infantil',
    rama: 'mixto',
    sede: 'Unidad Deportiva Lerdo',
    entrenador: 'Carlos Mendoza',
    telefono: '8716678899',
    integrantes: 18,
    fundadoEn: 2020,
    descripcion: 'Escuela infantil mixta de fútbol base en Ciudad Lerdo.',
    buscaJugadores: true,
    owner: 'usuario',
  },
  {
    nombre: 'Real Parque Victoria',
    disciplina: 'futbol_rapido',
    municipio: 'lerdo',
    categoria: 'libre',
    rama: 'mixto',
    sede: 'Canchas del Parque Victoria',
    entrenador: 'Luis Favela',
    telefono: '8711112233',
    integrantes: 10,
    fundadoEn: 2021,
    descripcion: 'Escuadra recreativa mixta de los fines de semana.',
    buscaJugadores: true,
    owner: 'admin',
  },
  {
    nombre: 'Matamoros Softbol Club',
    disciplina: 'softbol',
    municipio: 'matamoros',
    categoria: 'libre',
    rama: 'femenil',
    sede: 'Campo Deportivo Matamoros',
    entrenador: 'Claudia Mireles',
    telefono: '8717789900',
    integrantes: 16,
    fundadoEn: 2015,
    descripcion: 'Equipo femenil de softbol de la liga municipal de Matamoros.',
    buscaJugadores: true,
    owner: 'usuario',
  },
  {
    nombre: 'Cañeros de Matamoros',
    disciplina: 'beisbol',
    municipio: 'matamoros',
    categoria: 'libre',
    rama: 'varonil',
    sede: 'Parque de Béisbol Matamoros',
    entrenador: 'Raúl Escobedo',
    telefono: '8718890011',
    integrantes: 21,
    fundadoEn: 2005,
    descripcion: 'Equipo regional con historial en la liga mayor de La Laguna.',
    buscaJugadores: false,
    owner: 'admin',
  },
  {
    nombre: 'Leones de San Pedro',
    disciplina: 'basquetbol',
    municipio: 'san_pedro',
    categoria: 'libre',
    rama: 'varonil',
    sede: 'Unidad Deportiva San Pedro',
    entrenador: 'Arturo Rentería',
    telefono: '8721234567',
    integrantes: 13,
    fundadoEn: 2011,
    descripcion: 'Representativo de San Pedro de las Colonias en torneo estatal.',
    buscaJugadores: true,
    owner: 'usuario',
  },
  {
    nombre: 'Valkirias de San Pedro',
    disciplina: 'voleibol',
    municipio: 'san_pedro',
    categoria: 'juvenil',
    rama: 'femenil',
    sede: 'Auditorio Municipal San Pedro',
    entrenador: 'Diana Cepeda',
    telefono: '8722345678',
    integrantes: 12,
    fundadoEn: 2018,
    descripcion: 'Selección juvenil femenil enfocada en torneos intermunicipales.',
    buscaJugadores: false,
    owner: 'admin',
  },
  {
    nombre: 'Rieleros de Madero',
    disciplina: 'beisbol',
    municipio: 'francisco_i_madero',
    categoria: 'veteranos',
    rama: 'varonil',
    sede: 'Estadio Municipal Francisco I. Madero',
    entrenador: 'Ernesto Solís',
    telefono: '8723456789',
    integrantes: 20,
    fundadoEn: 1994,
    descripcion: 'Novena veterana tradicional de Francisco I. Madero.',
    buscaJugadores: false,
    owner: 'admin',
  },
  {
    nombre: 'Estrellas de Madero',
    disciplina: 'softbol',
    municipio: 'francisco_i_madero',
    categoria: 'libre',
    rama: 'mixto',
    sede: 'Polideportivo Francisco I. Madero',
    entrenador: 'Paola Galván',
    telefono: '8724567890',
    integrantes: 17,
    fundadoEn: 2022,
    descripcion: 'Club mixto de softbol lento con entrenamientos martes y jueves.',
    buscaJugadores: true,
    owner: 'usuario',
  },
  {
    nombre: 'Dunas de Viesca',
    disciplina: 'futbol',
    municipio: 'viesca',
    categoria: 'libre',
    rama: 'varonil',
    sede: 'Campo Municipal de Viesca',
    entrenador: 'Gabriel Morales',
    telefono: '8719901122',
    integrantes: 19,
    fundadoEn: 2010,
    descripcion: 'Club representativo de Viesca en la copa rural lagunera.',
    buscaJugadores: true,
    owner: 'admin',
  },
  {
    nombre: 'Águilas de Viesca',
    disciplina: 'voleibol',
    municipio: 'viesca',
    categoria: 'infantil',
    rama: 'mixto',
    sede: 'Cancha Municipal de Viesca',
    entrenador: 'Lorena Vázquez',
    telefono: '8710012233',
    integrantes: 11,
    fundadoEn: 2023,
    descripcion: 'Grupo infantil de iniciación al voleibol en Viesca.',
    buscaJugadores: false,
    owner: 'usuario',
  },
  {
    nombre: 'Bosque FC Torreón',
    disciplina: 'futbol_rapido',
    municipio: 'torreon',
    categoria: 'infantil',
    rama: 'varonil',
    sede: 'Bosque Venustiano Carranza',
    entrenador: 'Jorge Adame',
    telefono: '8712223344',
    integrantes: 12,
    fundadoEn: 2017,
    descripcion: 'Categoría infantil matutina en el Bosque Venustiano Carranza.',
    buscaJugadores: true,
    owner: 'admin',
  },
  {
    nombre: 'Bravas del Nazas',
    disciplina: 'basquetbol',
    municipio: 'lerdo',
    categoria: 'veteranos',
    rama: 'femenil',
    sede: 'Gimnasio Municipal Lerdo',
    entrenador: 'Nadia Quiroz',
    telefono: '8713334455',
    integrantes: 11,
    fundadoEn: 2008,
    descripcion: 'Equipo máster femenil de baloncesto de la zona metropolitana.',
    buscaJugadores: false,
    owner: 'usuario',
  },
  {
    nombre: 'Toros Unidad Torreón',
    disciplina: 'futbol',
    municipio: 'torreon',
    categoria: 'veteranos',
    rama: 'varonil',
    sede: 'Unidad Deportiva Torreón',
    entrenador: 'Fernando Lozano',
    telefono: '8714445566',
    integrantes: 23,
    fundadoEn: 2001,
    descripcion: 'Equipo de categoría máster sábados por la tarde en la Deportiva.',
    buscaJugadores: false,
    owner: 'admin',
  },
];

async function upsertSeedUser({ nombre, email, password, rol }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existente = await Usuario.findOne({ email: normalizedEmail });

  if (existente) {
    existente.nombre = nombre;
    existente.rol = rol;
    existente.password = password;
    await existente.save();
    return existente;
  }

  return Usuario.create({
    nombre,
    email: normalizedEmail,
    password,
    rol,
  });
}

/**
 * Seeds 1 admin, 1 regular user, and 18 Laguna teams idempotently using env credentials.
 */
export async function runSeed(options = {}) {
  const mongoUri = options.mongoUri ?? process.env.MONGODB_URI;
  const adminEmail = options.adminEmail ?? process.env.SEED_ADMIN_EMAIL;
  const adminPassword = options.adminPassword ?? process.env.SEED_ADMIN_PASSWORD;
  const userEmail = options.userEmail ?? process.env.SEED_USER_EMAIL;
  const userPassword = options.userPassword ?? process.env.SEED_USER_PASSWORD;

  const missing = [];
  if (!mongoUri) missing.push('MONGODB_URI');
  if (!adminEmail) missing.push('SEED_ADMIN_EMAIL');
  if (!adminPassword) missing.push('SEED_ADMIN_PASSWORD');
  if (!userEmail) missing.push('SEED_USER_EMAIL');
  if (!userPassword) missing.push('SEED_USER_PASSWORD');

  if (missing.length > 0) {
    throw new Error(
      `Faltan variables de entorno requeridas para seed: ${missing.join(', ')}`
    );
  }

  let openedHere = false;
  if (mongoose.connection.readyState === 0) {
    await connectDB(mongoUri);
    openedHere = true;
  }

  try {
    const admin = await upsertSeedUser({
      nombre: 'Administrador Club Laguna',
      email: adminEmail,
      password: adminPassword,
      rol: 'admin',
    });

    const usuario = await upsertSeedUser({
      nombre: 'Usuario Demo Laguna',
      email: userEmail,
      password: userPassword,
      rol: 'usuario',
    });

    let equiposCreados = 0;
    let equiposExistentes = 0;

    for (const item of SEED_EQUIPOS) {
      const { owner, ...equipoData } = item;
      const existente = await Equipo.findOne({ nombre: equipoData.nombre });
      if (existente) {
        equiposExistentes += 1;
        continue;
      }

      const creadoPor = owner === 'admin' ? admin._id : usuario._id;
      await Equipo.create({ ...equipoData, creadoPor });
      equiposCreados += 1;
    }

    return {
      admin: formatUsuario(admin),
      usuario: formatUsuario(usuario),
      equiposCreados,
      equiposExistentes,
      totalEquipos: SEED_EQUIPOS.length,
    };
  } finally {
    if (openedHere) {
      await disconnectDB();
    }
  }
}

const isCliRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCliRun) {
  dotenv.config();

  runSeed()
    .then((res) => {
      console.log('Seed completado correctamente:');
      console.log(`- Admin:   ${res.admin.email} (rol: ${res.admin.rol})`);
      console.log(`- Usuario: ${res.usuario.email} (rol: ${res.usuario.rol})`);
      console.log(
        `- Equipos: ${res.equiposCreados} creados, ${res.equiposExistentes} ya existían (total catálogo seed: ${res.totalEquipos})`
      );
      process.exit(0);
    })
    .catch((err) => {
      console.error('Error al ejecutar el seed:', err.message);
      process.exit(1);
    });
}
