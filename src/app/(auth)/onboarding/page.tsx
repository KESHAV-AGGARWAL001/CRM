import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserOrganizations } from "@/lib/helpers/org";
import { OnboardingForm } from "@/components/auth/onboarding-form";

export default async function OnboardingPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const orgs = await getUserOrganizations(supabase);

  if (orgs.length > 0) {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Set Up Your Organization</h1>
        <p className="text-muted-foreground">
          Create your organization to get started with BrokerHub
        </p>
      </div>
      <OnboardingForm />
    </div>
  );
}
