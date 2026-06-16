export enum UserRole {
  ADMIN = 'admin',
  EMPLOYEE = 'employee',
  SUPPLIER = 'supplier',
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}
