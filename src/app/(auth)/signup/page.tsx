// import next
import type { Metadata } from "next";
import { Suspense } from "react";

// import component
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = { title: "Đăng ký" };

const SignupPage = () => (
  <Suspense fallback={null}>
    <SignupForm />
  </Suspense>
);

export default SignupPage;
