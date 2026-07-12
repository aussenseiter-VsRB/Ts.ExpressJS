export interface SectionsEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface SectionsQuery {
  page?: number;
  limit?: number;
}

export interface CreateSectionsDto {
  [key: string]: unknown;
}

export interface UpdateSectionsDto {
  [key: string]: unknown;
}
