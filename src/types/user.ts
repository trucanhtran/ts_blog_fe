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

/** GET /users/:username: a public profile with the counts for its header. */
export interface Profile extends Author {
  bio: string | null;
  /** Published notes. */
  posts_count: number;
  /** Likes received on published notes. */
  likes_count: number;
}

/** PATCH /me; send only what changes. `avatar_id` null removes the avatar. */
export interface ProfileInput {
  name?: string;
  username?: string;
  bio?: string | null;
  /** Upload id from POST /uploads. */
  avatar_id?: string | null;
}

export interface AuthResponse {
  token: string;
  user: CurrentUser;
}
