import { pgTable, varchar, doublePrecision, text, customType } from 'drizzle-orm/pg-core';

// Definición de tipo personalizado para Geometry de PostGIS
const geometry = customType<{ data: string }>({
  dataType() {
    return 'geography(Point, 4326)';
  },
});

export const wifiPoints = pgTable('wifi_points', {
  id: varchar('id', { length: 255 }).primaryKey(),
  programa: varchar('programa', { length: 255 }),
  latitud: doublePrecision('latitud').notNull(),
  longitud: doublePrecision('longitud').notNull(),
  alcaldia: varchar('alcaldia', { length: 255 }),
  location: geometry('location'), // Para consultas espaciales rápidas
});
