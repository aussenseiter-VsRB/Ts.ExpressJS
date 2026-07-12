export interface ProfileEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileQuery {
  page?: number;
  limit?: number;
}

export interface CreateProfileDto {
  [key: string]: unknown;
}

export interface UpdateProfileDto {
  [key: string]: unknown;
}
