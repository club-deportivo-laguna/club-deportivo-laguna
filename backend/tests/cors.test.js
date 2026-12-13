import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import cors from 'cors';
import request from 'supertest';
import { buildCorsOptions, parseOrigins } from '../src/config/cors.js';

function appWith(corsOrigin) {
  const app = express();
  app.use(cors(buildCorsOptions(corsOrigin)));
  app.get('/api/ping', (req, res) => res.json({ ok: true }));
  return app;
}

describe('CORS (OPS-06)', () => {
  it('parseOrigins separa por coma, quita espacios y la diagonal final', () => {
    assert.deepEqual(parseOrigins(' http://localhost:5173/ , http://129.80.242.131 '), [
      'http://localhost:5173',
      'http://129.80.242.131',
    ]);
    assert.deepEqual(parseOrigins(''), []);
    assert.deepEqual(parseOrigins(undefined), []);
  });

  it('permite el origen configurado', async () => {
    const res = await request(appWith('http://localhost:5173'))
      .get('/api/ping')
      .set('Origin', 'http://localhost:5173');

    assert.equal(res.status, 200);
    assert.equal(res.headers['access-control-allow-origin'], 'http://localhost:5173');
  });

  it('acepta varios orígenes separados por coma', async () => {
    const res = await request(appWith('http://localhost:5173,http://129.80.242.131'))
      .get('/api/ping')
      .set('Origin', 'http://129.80.242.131');

    assert.equal(res.headers['access-control-allow-origin'], 'http://129.80.242.131');
  });

  it('no envía cabeceras CORS a un origen no permitido', async () => {
    const res = await request(appWith('http://localhost:5173'))
      .get('/api/ping')
      .set('Origin', 'http://sitio-malicioso.com');

    assert.equal(res.headers['access-control-allow-origin'], undefined);
  });

  it('responde el preflight (OPTIONS) con Authorization permitido', async () => {
    const res = await request(appWith('http://localhost:5173'))
      .options('/api/ping')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'DELETE')
      .set('Access-Control-Request-Headers', 'Authorization, Content-Type');

    assert.equal(res.status, 204);
    assert.match(res.headers['access-control-allow-methods'], /DELETE/);
    assert.match(res.headers['access-control-allow-headers'], /Authorization/);
  });

  it('permite peticiones sin Origin (curl, Postman, mismo origen)', async () => {
    const res = await request(appWith('http://localhost:5173')).get('/api/ping');
    assert.equal(res.status, 200);
  });
});
