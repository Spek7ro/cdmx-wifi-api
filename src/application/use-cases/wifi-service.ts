import { WifiRepository } from '../../domain/repositories/wifi-repository.js';
import { WifiPoint, PaginatedResponse } from '../../domain/entities/wifi-point.js';

export class WifiService {
  constructor(private wifiRepository: WifiRepository) {}

  async getAllPoints(page: number, limit: number): Promise<PaginatedResponse<WifiPoint>> {
    return this.wifiRepository.findAll(page, limit);
  }

  async getPointById(id: string): Promise<WifiPoint | null> {
    return this.wifiRepository.findById(id);
  }

  async getPointsByAlcaldia(alcaldia: string, page: number, limit: number): Promise<PaginatedResponse<WifiPoint>> {
    return this.wifiRepository.findByAlcaldia(alcaldia, page, limit);
  }

  async getPointsNearby(lat: number, lng: number, page: number, limit: number): Promise<PaginatedResponse<WifiPoint>> {
    return this.wifiRepository.findNearby(lat, lng, page, limit);
  }
}
