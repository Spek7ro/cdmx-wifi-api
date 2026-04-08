import { createServer } from './infrastructure/http/server.js';
import { DrizzleWifiRepository } from './infrastructure/database/drizzle-wifi-repository.js';
import { WifiService } from './application/use-cases/wifi-service.js';
import { ExcelProcessor } from './infrastructure/ingestion/excel-processor.js';
import { db } from './infrastructure/database/connection.js';
import { sql } from 'drizzle-orm';
import path from 'path';
import fs from 'fs';

async function start() {
  try {
    console.log('Iniciando app...');

    // 1. Inicializar repositorio y servicio
    const repository = new DrizzleWifiRepository();
    const wifiService = new WifiService(repository);

    // 2. Inicializar base de datos (PostGIS y Tablas)
    await db.execute(sql`CREATE EXTENSION IF NOT EXISTS postgis;`);
    
    // Creación manual de la tabla para asegurar que la prueba corra "out of the box"
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS wifi_points (
        id VARCHAR(255) PRIMARY KEY,
        programa VARCHAR(255),
        latitud DOUBLE PRECISION NOT NULL,
        longitud DOUBLE PRECISION NOT NULL,
        alcaldia VARCHAR(255),
        location GEOGRAPHY(Point, 4326)
      );
      CREATE INDEX IF NOT EXISTS wifi_points_location_idx ON wifi_points USING GIST (location);
    `);
    
    // 3. Verificar si hay datos, si no, procesar el Excel
    const countResult = await db.execute(sql`SELECT count(*) FROM wifi_points`);
    const total = Number((countResult.rows[0] as any).count);

    if (total === 0) {
      const excelPath = path.resolve(process.cwd(), '00-2025-wifi_gratuito_en_cdmx.xlsx');
      if (fs.existsSync(excelPath)) {
        const processor = new ExcelProcessor(repository);
        await processor.processFile(excelPath);
      } else {
        console.warn('No se encontró el archivo Excel de datos iniciales.');
      }
    } else {
      console.log(`La base de datos ya contiene ${total} puntos. Se omite la carga de datos.`);
    }

    // 4. Iniciar servidor
    const server = await createServer(wifiService);
    const port = Number(process.env.PORT) || 3000;
    
    await server.listen({ port, host: '0.0.0.0' });
    console.log(`Servidor ejecutándose en: http://localhost:${port}`);
    console.log(`Documentación Swagger: http://localhost:${port}/docs`);

  } catch (err) {
    console.error('Error al iniciar la app:', err);
    process.exit(1);
  }
}

start();
