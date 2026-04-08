import { db } from './connection.js';
import { wifiPoints } from './schema.js';
import { WifiRepository } from '../../domain/repositories/wifi-repository.js';
import { WifiPoint, PaginatedResponse } from '../../domain/entities/wifi-point.js';
import { eq, sql, count, and } from 'drizzle-orm';

export class DrizzleWifiRepository implements WifiRepository {
  async findAll(page: number, limit: number): Promise<PaginatedResponse<WifiPoint>> {
    const offset = (page - 1) * limit;
    
    const [totalResult] = await db.select({ count: count() }).from(wifiPoints);
    const data = await db.select().from(wifiPoints).limit(limit).offset(offset);
    
    return {
      data: data as WifiPoint[],
      total: Number(totalResult.count),
      page,
      limit
    };
  }

  async findById(id: string): Promise<WifiPoint | null> {
    const result = await db.select().from(wifiPoints).where(eq(wifiPoints.id, id));
    return (result[0] as WifiPoint) || null;
  }

  async findByAlcaldia(alcaldia: string, page: number, limit: number): Promise<PaginatedResponse<WifiPoint>> {
    const offset = (page - 1) * limit;
    
    const [totalResult] = await db.select({ count: count() })
      .from(wifiPoints)
      .where(eq(wifiPoints.alcaldia, alcaldia));
      
    const data = await db.select()
      .from(wifiPoints)
      .where(eq(wifiPoints.alcaldia, alcaldia))
      .limit(limit)
      .offset(offset);
    
    return {
      data: data as WifiPoint[],
      total: Number(totalResult.count),
      page,
      limit
    };
  }

  async findNearby(lat: number, lng: number, page: number, limit: number): Promise<PaginatedResponse<WifiPoint>> {
    const offset = (page - 1) * limit;
    
    // Consulta espacial usando PostGIS ST_Distance
    // Se ordena por la distancia entre el punto dado y la columna location
    const query = sql`
      SELECT *, ST_Distance(location, ST_SetSRID(ST_Point(${lng}, ${lat}), 4326)::geography) as distance
      FROM ${wifiPoints}
      ORDER BY distance ASC
      LIMIT ${limit} OFFSET ${offset}
    `;
    
    const data = await db.execute(query);
    const [totalResult] = await db.select({ count: count() }).from(wifiPoints);
    
    return {
      data: data.rows as unknown as WifiPoint[],
      total: Number(totalResult.count),
      page,
      limit
    };
  }

  async saveAll(puntos: WifiPoint[]): Promise<void> {
    // Inserción masiva optimizada
    await db.insert(wifiPoints).values(puntos.map(p => ({
      ...p,
      location: sql`ST_SetSRID(ST_Point(${p.longitud}, ${p.latitud}), 4326)::geography`
    }))).onConflictDoNothing();
  }
}
