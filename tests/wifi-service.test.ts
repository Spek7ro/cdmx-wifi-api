import { describe, it, expect, vi } from 'vitest';
import { WifiService } from '../src/application/use-cases/wifi-service.js';
import { WifiRepository } from '../src/domain/repositories/wifi-repository.js';

describe('WifiService', () => {
  const mockRepository: WifiRepository = {
    findAll: vi.fn(),
    findById: vi.fn(),
    findByAlcaldia: vi.fn(),
    findNearby: vi.fn(),
    saveAll: vi.fn(),
  };

  const wifiService = new WifiService(mockRepository);

  it('should call repository.findById when getPointById is called', async () => {
    const mockPoint = { id: '1', programa: 'Test', latitud: 0, longitud: 0, alcaldia: 'Test' };
    vi.mocked(mockRepository.findById).mockResolvedValue(mockPoint);

    const result = await wifiService.getPointById('1');

    expect(mockRepository.findById).toHaveBeenCalledWith('1');
    expect(result).toEqual(mockPoint);
  });
});
