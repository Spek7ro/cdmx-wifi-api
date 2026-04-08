export interface WifiPoint {
  id: string;
  programa: string;
  latitud: number;
  longitud: number;
  alcaldia: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
