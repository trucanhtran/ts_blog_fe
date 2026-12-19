// Typed client for the TS API, generated from ts_blog_api's swagger/v1/swagger.yaml
// (`make openapi-pack-typescript` there, then copy the tarball to vendor/).
//
// Every class runs on `apiRoot` from lib/axios, so the bearer token, timeout and 401
// handling are the same as for the rest of the app. Data functions in lib/notes, lib/auth,
// lib/comments, lib/topics and lib/uploads call these and keep the mock-mode switch.

// import lib
import {
  AuthApi,
  CommentsApi,
  Configuration,
  LikesApi,
  PostsApi,
  TopicsApi,
  UploadsApi,
  UsersApi,
} from "@ts-blog/api-client";

import { apiRoot } from "@/lib/axios";
import { API_ORIGIN } from "@/lib/env";

const configuration = new Configuration({ basePath: API_ORIGIN });

export const authApi = new AuthApi(configuration, API_ORIGIN, apiRoot);
export const postsApi = new PostsApi(configuration, API_ORIGIN, apiRoot);
export const likesApi = new LikesApi(configuration, API_ORIGIN, apiRoot);
export const commentsApi = new CommentsApi(configuration, API_ORIGIN, apiRoot);
export const topicsApi = new TopicsApi(configuration, API_ORIGIN, apiRoot);
export const uploadsApi = new UploadsApi(configuration, API_ORIGIN, apiRoot);
export const usersApi = new UsersApi(configuration, API_ORIGIN, apiRoot);

export type {
  Comment as ApiComment,
  CurrentUser as ApiCurrentUser,
  Image as ApiImage,
  Post as ApiPost,
  PostDetail as ApiPostDetail,
} from "@ts-blog/api-client";
