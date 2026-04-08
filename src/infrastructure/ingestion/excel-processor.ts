import XLSX from 'xlsx';
import { WifiPoint } from '../../domain/entities/wifi-point.js';
import { WifiRepository } from '../../domain/repositories/wifi-repository.js';
import path from 'path';

export class ExcelProcessor {
  constructor(private wifiRepository: WifiRepository) {}

  async processFile(filePath: string): Promise<void> {
    console.log(`Iniciando procesamiento de archivo: ${filePath}`);
    
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    
    // Convertir a JSON
    const data = XLSX.utils.sheet_to_json(sheet);
    
    const points: WifiPoint[] = data.map((row: any) => ({
      id: String(row.id || row.ID),
      programa: String(row.programa || ''),
      latitud: Number(row.latitud || 0),
      longitud: Number(row.longitud || 0),
      alcaldia: String(row.alcaldia || ''),
    })).filter(p => p.id && p.latitud !== 0);

    console.log(`Procesados ${points.length} puntos. Insertando en la base de datos...`);
    
    // Insertar en bloques para no saturar la conexión
    const chunkSize = 1000;
    for (let i = 0; i < points.length; i += chunkSize) {
      const chunk = points.slice(i, i + chunkSize);
      await this.wifiRepository.saveAll(chunk);
    }

    console.log('Carga de datos completada con éxito.');
  }
}
