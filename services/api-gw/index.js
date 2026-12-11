import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const HOST = '127.0.0.1';
const MAX_BODY_BYTES = 8_192;
const MAX_WAYPOINTS = 64;
const EARTH_RADIUS_KM = 6371.0088;
const WEB = new URL('../../apps/web/index.html', import.meta.url);

class RequestError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

function validPoint(point) {
  return Array.isArray(point) &&
    point.length === 2 &&
    point.every((x) => typeof x === 'number' && Number.isFinite(x)) &&
    Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90;
}

function distance(a, b) {
  const rad = (degrees) => degrees * Math.PI / 180;
  const deltaLat = rad(b[1] - a[1]);
  const deltaLon = rad(b[0] - a[0]);
  const h = Math.sin(deltaLat / 2) ** 2 +
    Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(deltaLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.max(0, Math.min(1, h))));
}

export function estimate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).length !== 1 || !Object.hasOwn(body, 'waypoints') ||
      !Array.isArray(body.waypoints) || body.waypoints.length < 2 ||
      body.waypoints.length > MAX_WAYPOINTS || !body.waypoints.every(validPoint)) {
    throw new RequestError(400, 'INVALID_WAYPOINTS');
  }
  const route = body.waypoints;
  const km = route.slice(1).reduce((total, point, index) => total + distance(route[index], point), 0);
  return {
    distanceKm: Math.round(km * 1000) / 1000,
    distanceKind: 'great-circle-waypoint-sum',
    waypointCount: route.length,
    isDemoEstimate: true,
    warning: 'Geodesic waypoint estimate only; not road distance, toll, tariff, or a billing quote.',
  };
}

function readJson(req) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError(415, 'JSON_REQUIRED');
  }
  const length = req.headers['content-length'];
  if (length !== undefined && Number(length) > MAX_BODY_BYTES) {
    throw new RequestError(413, 'REQUEST_TOO_LARGE');
  }
  return new Promise((resolve, reject) => {
    let count = 0;
    const chunks = [];
    req.on('error', reject);
    req.on('data', (chunk) => {
      count += chunk.length;
      if (count > MAX_BODY_BYTES) {
        chunks.length = 0;
        reject(new RequestError(413, 'REQUEST_TOO_LARGE'));
      } else {
        chunks.push(chunk);
      }
    });
    req.on('end', () => {
      if (count > MAX_BODY_BYTES) return;
      try {
        const input = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
        resolve(JSON.parse(input));
      } catch {
        reject(new RequestError(400, 'INVALID_JSON'));
      }
    });
  });
}

function json(res, status, data) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  res.end(JSON.stringify(data));
}

export async function createApp() {
  const web = await readFile(WEB);
  return createServer({ headersTimeout: 5_000, requestTimeout: 10_000 }, async (req, res) => {
    try {
      if (req.method === 'GET' && req.url === '/') {
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
          'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
        });
        res.end(web);
      } else if (req.method === 'POST' && req.url === '/api/calc') {
        json(res, 200, estimate(await readJson(req)));
      } else {
        req.resume();
        json(res, 404, { error: 'NOT_FOUND' });
      }
    } catch (error) {
      req.resume();
      const known = error instanceof RequestError;
      json(res, known ? error.status : 500, { error: known ? error.message : 'INTERNAL_ERROR' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = await createApp();
  app.listen(3000, HOST);
}
