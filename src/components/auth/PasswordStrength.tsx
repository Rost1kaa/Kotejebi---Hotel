"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { useMemo } from "react";

import { useLocale } from "@/lib/providers/LocaleProvider";
import { cn } from "@/lib/utils";

type PasswordStrengthProps = {
  password: string;
};

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const { t } = useLocale();

  const rules = useMemo(
    () => [
      {
        key: "length",
        label: t("auth.ruleLength"),
        passed: password.length >= 8
      },
      {
        key: "uppercase",
        label: t("auth.ruleUppercase"),
        passed: /[A-Z]/.test(password)
      },
      {
        key: "lowercase",
        label: t("auth.ruleLowercase"),
        passed: /[a-z]/.test(password)
      },
      {
        key: "number",
        label: t("auth.ruleNumber"),
        passed: /\d/.test(password)
      },
      {
        key: "symbol",
        label: t("auth.ruleSymbol"),
        passed: /[^A-Za-z0-9]/.test(password)
      }
    ],
    [password, t]
  );

  const score = rules.filter((rule) => rule.passed).length;
  const progress = (score / rules.length) * 100;

  const level =
    score <= 2 ? { label: t("auth.weak"), color: "rose" } :
    score <= 4 ? { label: t("auth.medium"), color: "amber" } :
    { label: t("auth.strong"), color: "emerald" };

  return (
    <section className="space-y-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">{t("auth.passwordStrength")}</h3>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold",
            level.color === "rose" && "bg-rose-100 text-rose-700",
            level.color === "amber" && "bg-amber-100 text-amber-700",
            level.color === "emerald" && "bg-emerald-100 text-emerald-700"
          )}
        >
          {level.label}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            level.color === "rose" && "bg-gradient-to-r from-rose-400 to-rose-500",
            level.color === "amber" && "bg-gradient-to-r from-amber-400 to-amber-500",
            level.color === "emerald" && "bg-gradient-to-r from-emerald-400 to-emerald-500"
          )}
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="grid gap-1.5 sm:grid-cols-2">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={cn(
              "flex items-center gap-2 text-xs transition-colors",
              rule.passed ? "text-emerald-700" : "text-slate-500"
            )}
          >
            {rule.passed ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Circle className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
