export interface User {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  roles: string[];
  accountStatus: string;
}

export interface Address {
  addressId: string;
  label?: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
}

export interface UserProfile extends User {
  createdAt: string;
  addresses: Address[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface ApiError {
  code: string;
  message: string;
  traceId?: string;
  timestamp?: string;
  fieldErrors?: Array<{
    field: string;
    message: string;
    rejectedValue?: unknown;
  }>;
}
