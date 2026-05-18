export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface StoredUser extends AuthUser {
  passwordHash: string;
  createdAt: string;
}
