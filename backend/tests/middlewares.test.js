import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import app from '../src/app.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { createHttpError } from '../src/utils/httpError.js';

describe('Middlewares: 404 y manejador de errores (BE-06)', () => {
  it('ruta inexistente responde 404 JSON sin campo details', async () => {
    const res = await request(app).get('/api/ruta-inexistente');

    assert.equal(res.status, 404);
    assert.match(res.headers['content-type'], /application\/json/);
    assert.match(res.body.error?.message, /Ruta no encontrada/);
    assert.equal(res.body.error?.details, undefined);
  });

  it('JSON malformado en el body responde 400 JSON claro', async () => {
    const res = await request(app)
      .post('/api/equipos')
      .set('Content-Type', 'application/json')
      .send('{"nombre": "incompleto"');

    assert.equal(res.status, 400);
    assert.match(res.headers['content-type'], /application\/json/);
    assert.equal(
      res.body.error?.message,
      'El cuerpo de la petición no es un JSON válido'
    );
  });

  it('errorHandler traduce duplicado Mongo (11000) a 409', async () => {
    const miniApp = express();
    miniApp.get('/dup', (_req, _res, next) => {
      const err = new Error('E11000 duplicate key');
      err.code = 11000;
      err.keyPattern = { email: 1 };
      next(err);
    });
    miniApp.use(errorHandler);

    const res = await request(miniApp).get('/dup');

    assert.equal(res.status, 409);
    assert.deepEqual(res.body, {
      error: { message: 'El valor de "email" ya está registrado' },
    });
  });

  it('errorHandler respeta errores HTTP 4xx personalizados sin filtrar details en 403', async () => {
    const miniApp = express();
    miniApp.get('/forbidden', (_req, _res, next) => {
      next(createHttpError(403, 'Solo el administrador puede eliminar', { extra: 'x' }));
    });
    miniApp.use(errorHandler);

    const res = await request(miniApp).get('/forbidden');

    assert.equal(res.status, 403);
    assert.deepEqual(res.body, {
      error: { message: 'Solo el administrador puede eliminar' },
    });
  });

  it('errorHandler oculta detalles internos y responde 500 en errores inesperados', async () => {
    const miniApp = express();
    miniApp.get('/boom', (_req, _res, next) => {
      next(new Error('Fallo interno secreto de prueba'));
    });
    miniApp.use(errorHandler);

    const res = await request(miniApp).get('/boom');

    assert.equal(res.status, 500);
    assert.deepEqual(res.body, {
      error: { message: 'Error interno del servidor' },
    });
  });
});
