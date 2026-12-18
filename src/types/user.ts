/** Public author info embedded in notes and comments. */
export interface Author {
  id: number;
  username: string;
  name: string;
  avatar_url: string | null;
}

/** The signed-in user (GET /me, sign-in / sign-up responses). */
export interface CurrentUser extends Author {
  email: string;
  bio: string | null;
}

export interface AuthResponse {
  token: string;
  user: CurrentUser;
}
