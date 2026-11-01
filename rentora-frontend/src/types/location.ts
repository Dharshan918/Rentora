export interface LocationResolveResponse {
  city: string;
  slug: string;
  pincode: string;
  state: string;
  serviceable: boolean;
}

export interface UserLocationState {
  city: string;
  slug: string;
  pincode: string;
  state: string;
  isServiceable: boolean;
}
