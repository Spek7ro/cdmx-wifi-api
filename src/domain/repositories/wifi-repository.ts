import { WifiPoint, PaginatedResponse } from '../entities/wifi-point.js';

export interface WifiRepository {
  findAll(page: number, limit: number): Promise<PaginatedResponse<WifiPoint>>;
  findById(id: string): Promise<WifiPoint | null>;
  findByAlcaldia(alcaldia: string, page: number, limit: number): Promise<PaginatedResponse<WifiPoint>>;
  findNearby(lat: number, lng: number, page: number, limit: number): Promise<PaginatedResponse<WifiPoint>>;
  saveAll(puntos: WifiPoint[]): Promise<void>;
}
