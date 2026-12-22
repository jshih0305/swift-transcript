"use client";

import { format } from "date-fns";
import { Coins, LoaderCircle, Receipt } from "lucide-react";
import { useState } from "react";

import { AppHeader } from "@/components/AppHeader";

export interface CreditProduct {
  id: string;
  name: string;
  credits: number;
  price_usd: number;
}

export interface CreditTransaction {
  id: string;
  amount: number;
  type: string;
  description: string | null;
  created_at: string;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

type TypeStyle = { label: string; className: string };

const DEDUCTION_STYLE: TypeStyle = {
  label: "Usage / 使用",
  className: "border-border bg-secondary text-muted-foreground",
};

const TYPE_STYLES: Record<string, TypeStyle> = {
  purchase: {
    label: "Purchase / 購買",
    className: "border-chart-2/30 bg-chart-2/10 text-chart-2",
  },
  signup_bonus: {
    label: "Welcome bonus / 新手禮",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  deduction: DEDUCTION_STYLE,
  admin_grant: {
    label: "Grant / 贈送",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
};

function formatAmount(amount: number) {
  if (amount > 0) return `+${amount}`;
  return String(amount);
}

function TierCard({
  product,
  baselinePerCredit,
  disabled,
  isBuying,
  onBuy,
}: {
  product: CreditProduct;
  baselinePerCredit: number;
  disabled: boolean;
  isBuying: boolean;
  onBuy: () => void;
}) {
  const perCredit = product.price_usd / product.credits;
  // Extra credits per dollar compared with the smallest pack.
  const bonusPct = Math.round((baselinePerCredit / perCredit - 1) * 100);

  return (
    <div className="glass-panel flex flex-col rounded-2xl p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold">{product.name}</h3>
        {bonusPct > 0 && (
          <span className="rounded-full border border-chart-2/30 bg-chart-2/10 px-2.5 py-0.5 text-xs font-bold text-chart-2">
            +{bonusPct}% bonus
          </span>
        )}
      </div>
      <p className="mt-4 text-4xl font-bold tracking-[-0.03em] tabular-nums">
        {usd.format(product.price_usd)}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        {usd.format(perCredit)} per credit · {product.credits} min of video
      </p>
      <button
        type="button"
        onClick={onBuy}
        disabled={disabled}
        className="button-glow mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary-glow disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isBuying ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          "Buy / 購買"
        )}
      </button>
    </div>
  );
}

export function CreditsPage({
  balance,
  products,
  transactions,
}: {
  balance: number;
  products: CreditProduct[];
  transactions: CreditTransaction[];
}) {
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Discounts are measured against the smallest pack.
  const baseline = products.reduce<CreditProduct | null>(
    (min, p) => (!min || p.credits < min.credits ? p : min),
    null,
  );
  const baselinePerCredit = baseline ? baseline.price_usd / baseline.credits : 0;

  const buy = async (productId: string) => {
    setError("");
    setPurchasingId(productId);
    try {
      const res = await fetch("/api/credits/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId }),
      });
      const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !body.url) throw new Error(body.error ?? "Checkout failed");
      window.location.href = body.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setPurchasingId(null);
    }
  };

  return (
    <main className="page-ambient relative min-h-screen overflow-hidden bg-background">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-35" />
      <AppHeader current="credits" credits={balance} />

      <div className="relative z-10 mx-auto w-full max-w-5xl space-y-8 px-5 py-12 sm:px-8 sm:py-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-glow">
            Credits
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
            Your credits / 你的點數
          </h1>
        </div>

        <section className="glass-panel flex items-center gap-5 rounded-2xl p-6 sm:p-8">
          <div className="icon-tile size-12 shrink-0 rounded-2xl">
            <Coins className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Balance / 餘額</p>
            <p className="text-4xl font-bold tracking-[-0.03em] tabular-nums">{balance}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              1 credit = 1 minute of video / 1 點 = 1 分鐘影片
            </p>
          </div>
        </section>

        <section aria-labelledby="packs-heading">
          <h2 id="packs-heading" className="section-title text-xl">
            Buy credits / 購買點數
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {products.map((product) => (
              <TierCard
                key={product.id}
                product={product}
                baselinePerCredit={baselinePerCredit}
                disabled={purchasingId !== null}
                isBuying={purchasingId === product.id}
                onBuy={() => void buy(product.id)}
              />
            ))}
          </div>
          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Test mode: pay with card 4242 4242 4242 4242, any future date and any CVC. /
            測試模式：請用 4242 4242 4242 4242 測試卡。
          </p>
        </section>

        <section
          className="glass-panel overflow-hidden rounded-2xl"
          aria-labelledby="history-heading"
        >
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <h2 id="history-heading" className="text-sm font-semibold">
              History / 交易紀錄
            </h2>
          </div>
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <div className="icon-tile size-12 rounded-2xl">
                <Receipt className="size-5" aria-hidden="true" />
              </div>
              <p className="mt-5 font-medium">No transactions yet. / 尚無交易紀錄。</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    <th className="px-5 py-3 font-semibold sm:px-6">Date</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Type</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Details</th>
                    <th className="px-5 py-3 text-right font-semibold sm:px-6">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => {
                    const style = TYPE_STYLES[tx.type] ?? DEDUCTION_STYLE;
                    return (
                      <tr key={tx.id} className="border-b border-border/60 last:border-0">
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground sm:px-6">
                          <time dateTime={tx.created_at} suppressHydrationWarning>
                            {format(new Date(tx.created_at), "yyyy-MM-dd HH:mm")}
                          </time>
                        </td>
                        <td className="px-5 py-3.5 sm:px-6">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.className}`}
                          >
                            {style.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 sm:px-6">{tx.description ?? "—"}</td>
                        <td
                          className={`px-5 py-3.5 text-right font-semibold tabular-nums sm:px-6 ${
                            tx.amount > 0 ? "text-chart-2" : "text-muted-foreground"
                          }`}
                        >
                          {formatAmount(tx.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
