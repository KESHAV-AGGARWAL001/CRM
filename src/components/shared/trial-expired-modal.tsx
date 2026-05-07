"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TrialExpiredModalProps {
  open: boolean;
}

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const plans = [
  {
    name: "Pro",
    price: 999,
    features: ["5 team members", "5,000 leads", "5 GB storage", "API access"],
  },
  {
    name: "Enterprise",
    price: 4999,
    features: ["Unlimited team", "Unlimited leads", "50 GB storage", "White label", "Priority support"],
  },
];

export function TrialExpiredModal({ open }: TrialExpiredModalProps) {
  const router = useRouter();

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <DialogTitle className="text-center">Your Trial Has Expired</DialogTitle>
          <DialogDescription className="text-center">
            Upgrade to a paid plan to continue using BrokerHub. Your data is safe and will be
            available once you subscribe.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2 mt-4">
          {plans.map((plan) => (
            <div key={plan.name} className="rounded-lg border p-4 space-y-3">
              <div>
                <h3 className="font-semibold">{plan.name}</h3>
                <p className="text-sm text-muted-foreground">{INR.format(plan.price)}/month</p>
              </div>
              <ul className="space-y-1.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-3.5 w-3.5 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Button className="w-full mt-2" onClick={() => router.push("/settings?tab=billing")}>
          Choose a Plan
        </Button>
      </DialogContent>
    </Dialog>
  );
}
