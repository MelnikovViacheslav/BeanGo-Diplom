// src/types/express.d.ts

type JwtUserPayload = {
  id: number;
  email: string | null;
  display_name: string | null;
  is_guest: boolean;
  roles: string[];
};

declare module 'express-serve-static-core' {
  interface Request {
    user?: JwtUserPayload;
  }

  interface Response {
    cookie: (
      name: string,
      value: string,
      options?: {
        httpOnly?: boolean;
        sameSite?: boolean | 'lax' | 'strict' | 'none';
        secure?: boolean;
        maxAge?: number;
        expires?: Date;
        path?: string;
        domain?: string;
      },
    ) => this;
  }
}