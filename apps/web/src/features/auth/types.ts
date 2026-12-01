export type Role = "buyer" | "owner" | "agent" | "admin";

export interface AuthUser {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  roles: Role[];
  email_verified: boolean;
  phone_verified: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  refresh_token: string;
  user: AuthUser;
}

/** State returned by auth Server Actions to the forms (via useActionState). */
export interface FormState {
  error?: string;
  fields?: Record<string, string>;
  values?: Record<string, string>;
  notice?: string;
}
