// import next
import type { Metadata } from "next";

// import component
import { ProfileView } from "@/components/profile/ProfileView";

type Params = { params: Promise<{ username: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const { username } = await params;
  return { title: `@${decodeURIComponent(username)}` };
};

const ProfilePage = async ({ params }: Params) => {
  const { username } = await params;
  return <ProfileView username={decodeURIComponent(username)} />;
};

export default ProfilePage;
