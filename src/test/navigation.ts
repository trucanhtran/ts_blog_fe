// Shared next/navigation mock (installed in setup.ts). Tests change `navigation.pathname`
// or `navigation.search` and assert on `router.push` / `router.replace` / `router.back`.
import { vi } from "vitest";

export const router = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
};

export const navigation = { pathname: "/", search: "" };

export const resetNavigation = () => {
  Object.values(router).forEach((fn) => fn.mockReset());
  navigation.pathname = "/";
  navigation.search = "";
};

export const navigationModule = {
  useRouter: () => router,
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
  useParams: () => ({}),
  notFound: vi.fn(),
  redirect: vi.fn(),
};
