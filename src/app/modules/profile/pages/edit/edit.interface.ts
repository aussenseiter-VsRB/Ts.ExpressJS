export interface EditEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface EditQuery {
  page?: number;
  limit?: number;
}

export interface CreateEditDto {
  [key: string]: unknown;
}

export interface UpdateEditDto {
  [key: string]: unknown;
}
