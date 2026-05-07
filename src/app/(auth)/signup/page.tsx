import { SignupForm } from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Create your BrokerHub account</h1>
        <p className="text-muted-foreground">Start managing your property leads in minutes</p>
      </div>
      <SignupForm />
    </div>
  );
}
