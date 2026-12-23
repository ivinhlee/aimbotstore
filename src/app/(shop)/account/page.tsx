import { ProfileForm } from "@/components/account/profile-form";
import { getCurrentUser } from "@/server/auth";
import { redirect } from "next/navigation";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login?next=/account");

  return (
    <ProfileForm
      email={user.email}
      fullName={user.fullName}
      phone={user.phone}
    />
  );
}
