import mongoose from 'mongoose';
import {
  CATEGORIAS,
  DISCIPLINAS,
  MUNICIPIOS,
  RAMAS,
} from '../config/catalogos.js';

const emptyStringToUndefined = (value) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const equipoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      trim: true,
      required: [true, 'El nombre es obligatorio'],
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
      maxlength: [80, 'El nombre no puede exceder 80 caracteres'],
    },
    disciplina: {
      type: String,
      trim: true,
      required: [true, 'La disciplina es obligatoria'],
      enum: {
        values: DISCIPLINAS,
        message: 'La disciplina "{VALUE}" no es válida',
      },
    },
    municipio: {
      type: String,
      trim: true,
      required: [true, 'El municipio es obligatorio'],
      enum: {
        values: MUNICIPIOS,
        message: 'El municipio "{VALUE}" no es válido',
      },
    },
    categoria: {
      type: String,
      trim: true,
      required: [true, 'La categoría es obligatoria'],
      enum: {
        values: CATEGORIAS,
        message: 'La categoría "{VALUE}" no es válida',
      },
    },
    rama: {
      type: String,
      trim: true,
      required: [true, 'La rama es obligatoria'],
      enum: {
        values: RAMAS,
        message: 'La rama "{VALUE}" no es válida',
      },
    },
    sede: {
      type: String,
      trim: true,
      required: [true, 'La sede es obligatoria'],
      minlength: [3, 'La sede debe tener al menos 3 caracteres'],
      maxlength: [100, 'La sede no puede exceder 100 caracteres'],
    },
    entrenador: {
      type: String,
      trim: true,
      set: emptyStringToUndefined,
      maxlength: [80, 'El nombre del entrenador no puede exceder 80 caracteres'],
    },
    telefono: {
      type: String,
      trim: true,
      set: emptyStringToUndefined,
      validate: {
        validator: (value) => value == null || /^\d{10}$/.test(value),
        message: 'El teléfono debe tener exactamente 10 dígitos',
      },
    },
    integrantes: {
      type: Number,
      min: [5, 'El número de integrantes debe ser al menos 5'],
      max: [40, 'El número de integrantes no puede exceder 40'],
      validate: {
        validator: (value) => value == null || Number.isInteger(value),
        message: 'El número de integrantes debe ser un número entero',
      },
    },
    fundadoEn: {
      type: Number,
      validate: {
        validator: (value) =>
          value == null ||
          (Number.isInteger(value) &&
            value >= 1950 &&
            value <= new Date().getFullYear()),
        message: () =>
          `El año de fundación debe ser un entero entre 1950 y ${new Date().getFullYear()}`,
      },
    },
    descripcion: {
      type: String,
      trim: true,
      set: emptyStringToUndefined,
      maxlength: [500, 'La descripción no puede exceder 500 caracteres'],
    },
    buscaJugadores: {
      type: Boolean,
      default: false,
    },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

equipoSchema.index({ createdAt: -1 });
equipoSchema.index({ disciplina: 1, municipio: 1, categoria: 1, rama: 1 });

const Equipo = mongoose.models.Equipo || mongoose.model('Equipo', equipoSchema);

export default Equipo;
