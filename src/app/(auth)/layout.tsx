// import theme
import { placeholderTones } from "@/theme/tokens";

const HEIGHTS = [300, 220, 380, 260, 340, 240, 320, 400, 280, 360, 200, 300];
const BLOCKS = Array.from({ length: 36 }, (_, i) => ({
  height: HEIGHTS[i % HEIGHTS.length],
  tone: placeholderTones[i % placeholderTones.length],
}));

/** Sign-in / sign-up: a card over a dimmed, decorative masonry (Login wireframe). */
const AuthLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
    <div
      aria-hidden
      className="absolute inset-x-0 top-0 columns-[160px] gap-4 p-4 sm:columns-[220px] sm:p-6"
    >
      {BLOCKS.map((block, i) => (
        <div
          key={i}
          className="mb-4 break-inside-avoid rounded-2xl"
          style={{ height: block.height, backgroundColor: block.tone }}
        />
      ))}
    </div>
    <div aria-hidden className="absolute inset-0 bg-ink/55" />
    <main id="main" className="relative flex w-full justify-center">
      {children}
    </main>
  </div>
);

export default AuthLayout;
