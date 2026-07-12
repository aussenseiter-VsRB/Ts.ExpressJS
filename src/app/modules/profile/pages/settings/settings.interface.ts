export interface SettingsEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface SettingsQuery {
  page?: number;
  limit?: number;
}

export interface CreateSettingsDto {
  [key: string]: unknown;
}

export interface UpdateSettingsDto {
  [key: string]: unknown;
}
