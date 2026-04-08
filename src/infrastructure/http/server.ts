import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { WifiService } from '../../application/use-cases/wifi-service.js';
import { z } from 'zod';

export async function createServer(wifiService: WifiService) {
  const fastify = Fastify({ logger: true });

  // Configuración de Swagger
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'CDMX WiFi API',
        description: 'API para consulta de puntos de acceso WiFi en la Ciudad de México',
        version: '1.0.0',
      },
      servers: [{ url: 'http://localhost:3000' }],
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
  });

  // Endpoints
  
  // 1. Obtener una lista paginada y el total de puntos de acceso WiFi
  fastify.get('/wifi', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'number', default: 1 },
          limit: { type: 'number', default: 10 },
        },
      },
    },
    handler: async (request, reply) => {
      const { page, limit } = request.query as any;
      return wifiService.getAllPoints(page, limit);
    },
  });

  // 2. Consultar la información de un punto dado su ID
  fastify.get('/wifi/:id', {
    handler: async (request, reply) => {
      const { id } = request.params as any;
      const point = await wifiService.getPointById(id);
      if (!point) return reply.status(404).send({ error: 'Punto no encontrado' });
      return point;
    },
  });

  // 3. Obtener una lista paginada y el total de puntos de acceso dada una alcaldía
  fastify.get('/wifi/alcaldia/:alcaldia', {
    handler: async (request, reply) => {
      const { alcaldia } = request.params as any;
      const { page, limit } = (request.query as any) || { page: 1, limit: 10 };
      return wifiService.getPointsByAlcaldia(alcaldia, Number(page || 1), Number(limit || 10));
    },
  });

  // 4. Obtener una lista paginada y el total de puntos WiFi ordenada por proximidad
  fastify.get('/wifi/near', {
    schema: {
      querystring: {
        type: 'object',
        required: ['lat', 'lng'],
        properties: {
          lat: { type: 'number' },
          lng: { type: 'number' },
          page: { type: 'number', default: 1 },
          limit: { type: 'number', default: 10 },
        },
      },
    },
    handler: async (request, reply) => {
      const { lat, lng, page, limit } = request.query as any;
      return wifiService.getPointsNearby(Number(lat), Number(lng), Number(page), Number(limit));
    },
  });

  return fastify;
}
