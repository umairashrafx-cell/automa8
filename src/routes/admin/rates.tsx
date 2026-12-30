import { useEffect, useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2 } from "lucide-react";
import { AdminNotice, RatesSkeleton, adminField } from "@/components/admin/ui";
import { loadWorkspace, saveRateCard } from "@/lib/proposal.functions";
import { CARE_ITEMS, ITEMS, SCOPE_GROUPS, type RateCard, type ScopeItem } from "@/lib/proposal";
import { CURRENCY_CODES, rateFor } from "@/lib/budget";

const CURRENCY_KEY = "automa8.rates.currency";

/** `$` reads better than `USD` next to a field; every other currency goes by its code. */
function currencyMark(currency: string) {
  return currency === "USD" ? "$" : currency;
}

export const Route = createFileRoute("/admin/rates")({
  loader: async () => {
    const result = await loadWorkspace();
    if (!result.ok && result.reason === "auth") throw redirect({ to: "/admin/login" });
    return result;
  },
  component: RatesPage,
  pendingComponent: RatesSkeleton,
});

function RatesPage() {
  const result = Route.useLoaderData();

  if (!result.ok) {
    return <AdminNotice title="The rate card isn’t available" message={result.message} />;
  }
  return <RateEditor saved={result.data.rateCard} />;
}

/**
 * Your standard prices. They are held in US dollars so a proposal can be quoted in any
 * currency, but you can type them in whichever one you actually think in — the figures
 * convert as you switch. A rate changed here becomes the starting price on every new
 * proposal; changing one inside a proposal still only affects that proposal.
 */
function RateEditor({ saved }: { saved: RateCard }) {
  const save = useServerFn(saveRateCard);
  const [draft, setDraft] = useState<RateCard>(saved);
  const [state, setState] = useState<"clean" | "dirty" | "saving" | "error">("clean");
  const [adjust, setAdjust] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [currency, setCurrency] = useState("USD");

  // Remember the currency per browser; it is a convenience, so a blocked store just means USD.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_KEY);
      if (saved && CURRENCY_CODES.includes(saved)) setCurrency(saved);
    } catch {
      /* private window, or site data blocked */
    }
  }, []);

  function chooseCurrency(next: string) {
    setCurrency(next);
    try {
      localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      /* nothing to do: the page works the same either way */
    }
  }

  const rate = rateFor(currency);
  const starting = (key: string) => ITEMS.get(key)?.usd ?? 0;
  const value = (key: string) => draft[key] ?? starting(key);

  function setPrice(key: string, usd: number) {
    setDraft((current) => ({ ...current, [key]: Math.max(0, usd) }));
    setState("dirty");
  }

  function adjustAll() {
    if (!adjust) return;
    const next: RateCard = {};
    for (const key of ITEMS.keys()) {
      next[key] = Math.max(0, Math.round(value(key) * (1 + adjust / 100) * 1000000) / 1000000);
    }
    setDraft(next);
    setState("dirty");
  }

  async function onSave() {
    setState("saving");
    const response = await save({ data: { prices: draft } }).catch(() => null);
    setState(response?.ok ? "clean" : "error");
  }

  return (
    <>
      <h1 className="type-title">Rate card</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        {currency === "USD" ? (
          <>Prices are in US dollars; each proposal converts them to the client&apos;s currency.</>
        ) : (
          <>
            Showing {currency} at {rate.toLocaleString("en")} per US dollar. Type the figures you
            quote and they are kept as dollars underneath, so a proposal still prices correctly in
            any currency.
          </>
        )}{" "}
        You only need to set the ones you sell. Anything you leave alone keeps its starting price
        and only counts when it&apos;s ticked on a proposal.
      </p>

      {/* Stays in view, so Save is never a long scroll away. */}
      <div className="sticky top-16 z-20 -mx-5 mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-border bg-background px-5 py-4 max-md:static md:top-20">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <div>
            <label htmlFor="rate-currency" className="type-small mb-1.5 block font-medium">
              Show prices in
            </label>
            <select
              id="rate-currency"
              value={currency}
              onChange={(e) => chooseCurrency(e.target.value)}
              className={`${adminField} field-select w-28!`}
            >
              {CURRENCY_CODES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rate-adjust" className="type-small mb-1.5 block font-medium">
              Adjust every rate by %
            </label>
            <div className="flex gap-2">
              <input
                id="rate-adjust"
                type="number"
                value={adjust}
                onChange={(e) => setAdjust(Number(e.target.value) || 0)}
                className={`${adminField} w-24! text-right tabular-nums`}
              />
              <button
                type="button"
                onClick={adjustAll}
                disabled={!adjust}
                className="btn btn-secondary h-11!"
              >
                Apply
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                setTimeout(() => setConfirmReset(false), 5000);
                return;
              }
              setConfirmReset(false);
              setDraft({});
              setState("dirty");
            }}
            className="btn btn-secondary h-11!"
          >
            {confirmReset ? "Confirm reset" : "Reset to starting rates"}
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={state === "saving" || state === "clean"}
            className={`btn h-11! ${state === "clean" ? "btn-secondary" : "btn-primary"}`}
          >
            {state === "saving" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {state === "clean" && <Check className="size-4" aria-hidden="true" />}
            {state === "saving"
              ? "Saving…"
              : state === "clean"
                ? "Saved"
                : state === "error"
                  ? "Try again"
                  : "Save rate card"}
          </button>
        </div>
      </div>

      <div className="mt-4">
        {SCOPE_GROUPS.map((group) => (
          <RateGroup
            key={group.id}
            name={group.name}
            sub={`${group.items.length} items, one-time`}
            items={group.items}
            value={value}
            starting={starting}
            setPrice={setPrice}
            currency={currency}
            rate={rate}
          />
        ))}
        <RateGroup
          name="Monthly care plan"
          sub={`${CARE_ITEMS.length} items, billed every month`}
          items={CARE_ITEMS}
          value={value}
          starting={starting}
          setPrice={setPrice}
          currency={currency}
          rate={rate}
        />
      </div>
    </>
  );
}

function RateGroup({
  name,
  sub,
  items,
  value,
  starting,
  setPrice,
  currency,
  rate,
}: {
  name: string;
  sub: string;
  items: readonly ScopeItem[];
  value: (key: string) => number;
  starting: (key: string) => number;
  setPrice: (key: string, usd: number) => void;
  currency: string;
  rate: number;
}) {
  return (
    <section className="grid gap-x-14 gap-y-5 border-b border-border py-10 last:border-b-0 lg:grid-cols-[1fr_2.4fr]">
      <div>
        <h2 className="type-heading text-2xl!">{name}</h2>
        <p className="type-small mt-1 text-muted-foreground">{sub}</p>
      </div>

      <div>
        {items.map((item) => {
          const current = value(item.key);
          const changed = Math.abs(current - starting(item.key)) > 0.005;
          return (
            <div
              key={item.key}
              className="grid grid-cols-[minmax(0,1fr)_132px] items-center gap-4 py-2.5 sm:grid-cols-[minmax(0,1fr)_176px]"
            >
              <label htmlFor={`rate-${item.key}`} className="min-w-0 cursor-pointer">
                <span className="block font-medium leading-snug">{item.label}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
                  {item.note}
                  {changed && (
                    <span className="block text-copper-ink">Changed from the starting rate</span>
                  )}
                </span>
              </label>
              <div className="flex items-center gap-2">
                <span className="whitespace-nowrap text-sm text-muted-foreground">
                  {currencyMark(currency)}
                </span>
                <input
                  id={`rate-${item.key}`}
                  type="number"
                  min={0}
                  // Shown in the chosen currency, stored as the dollars it came from.
                  value={Math.round(current * rate)}
                  onChange={(e) => setPrice(item.key, (Number(e.target.value) || 0) / rate)}
                  className={`${adminField} text-right tabular-nums`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
