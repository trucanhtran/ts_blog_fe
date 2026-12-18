/** Public profile embedded in notes and comments (API `UserSerializer`). */
export interface Author {
  id: number;
  username: string;
  name: string;
  avatar_url: string | null;
  bio?: string | null;
  created_at?: string;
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
