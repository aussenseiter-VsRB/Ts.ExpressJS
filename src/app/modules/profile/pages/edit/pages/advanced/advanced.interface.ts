export interface AdvancedEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdvancedQuery {
  page?: number;
  limit?: number;
}

export interface CreateAdvancedDto {
  [key: string]: unknown;
}

export interface UpdateAdvancedDto {
  [key: string]: unknown;
}
