"use client";

interface UsageMeterProps {
  label: string;
  current: number;
  limit: number;
  unit?: string;
}

export function UsageMeter({ label, current, limit, unit }: UsageMeterProps) {
  const isUnlimited = limit === -1;
  const percentage = isUnlimited ? 0 : Math.min((current / limit) * 100, 100);
  const barColor =
    percentage >= 95
      ? "bg-red-500"
      : percentage >= 80
        ? "bg-yellow-500"
        : "bg-primary";

  const formatValue = (val: number) => val.toLocaleString("en-IN");

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">
          {isUnlimited ? (
            <>{formatValue(current)} / Unlimited</>
          ) : (
            <>
              {formatValue(current)} / {formatValue(limit)}
              {unit ? ` ${unit}` : ""}
            </>
          )}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-secondary">
        {isUnlimited ? (
          <div className="h-full w-full rounded-full bg-primary/20" />
        ) : (
          <div
            className={`h-full rounded-full transition-all ${barColor}`}
            style={{ width: `${percentage}%` }}
          />
        )}
      </div>
      {!isUnlimited && percentage >= 80 && (
        <p className="text-xs text-muted-foreground">
          {percentage >= 95
            ? "You've almost reached your limit. Consider upgrading."
            : "You're approaching your limit."}
        </p>
      )}
    </div>
  );
}
