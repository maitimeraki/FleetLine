export interface JwtPayload {
  sub: string; // user ID
  email: string;
  iat: number;
  exp: number;
  aud?: string;
  iss?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}
