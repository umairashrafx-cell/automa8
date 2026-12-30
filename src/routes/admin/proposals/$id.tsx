import { useMemo, useState } from "react";
import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check, ChevronRight, Loader2, Printer, X } from "lucide-react";
import { loadProposal, saveProposal } from "@/lib/proposal.functions";
import { ProposalDocument } from "@/components/admin/ProposalDocument";
import { AdminNotice, BuilderSkeleton, adminField } from "@/components/admin/ui";
import { COUNTRIES, currencyFor, rateFor } from "@/lib/budget";
import { PROJECT_TYPES, TIMELINES } from "@/lib/enquiry";
import {
  CARE_ITEMS,
  PRESETS,
  SCOPE_GROUPS,
  computeTotals,
  formatMoney,
  unitPrice,
  type Proposal,
  type RateCard,
  type ScopeItem,
} from "@/lib/proposal";

export const Route = createFileRoute("/admin/proposals/$id")({
  loader: async ({ params }) => {
    const result = await loadProposal({ data: { id: params.id } });
    if (!result.ok && result.reason === "auth") throw redirect({ to: "/admin/login" });
    return result;
  },
  component: BuilderPage,
  pendingComponent: BuilderSkeleton,
});

function BuilderPage() {
  const result = Route.useLoaderData();

  if (!result.ok) {
    return (
      <AdminNotice title="This proposal didn’t open" message={result.message}>
        <Link to="/admin" className="btn btn-secondary">
          Back to proposals
        </Link>
      </AdminNotice>
    );
  }

  return <Builder saved={result.data.proposal} card={result.data.rateCard} />;
}

type Saved = { id: string; createdAt: string } & Proposal;

function Builder({ saved, card }: { saved: Saved; card: RateCard }) {
  const save = useServerFn(saveProposal);
  const [proposal, setProposal] = useState<Proposal>(saved);
  const [tab, setTab] = useState<"build" | "doc">("build");
  const [state, setState] = useState<"clean" | "dirty" | "saving" | "error">("clean");

  const totals = useMemo(() => computeTotals(proposal, card), [proposal, card]);
  const money = (usd: number) => formatMoney(usd, proposal.pricing);

  /** Every edit goes through here, so "unsaved changes" can never be missed. */
  function edit(change: (draft: Proposal) => Proposal) {
    setProposal((current) => change(structuredClone(current)));
    setState("dirty");
  }

  async function onSave() {
    setState("saving");
    const response = await save({ data: { ...proposal, id: saved.id } }).catch(() => null);
    setState(response?.ok ? "clean" : "error");
  }

  function applyPreset(preset: (typeof PRESETS)[number]) {
    edit((d) => ({
      ...d,
      services: [...preset.services],
      items: { ...preset.items },
      care: [...preset.care],
      overrides: {},
    }));
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 print:hidden">
        <div className="min-w-0">
          <Link
            to="/admin"
            className="type-small inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All proposals
          </Link>
          <h1 className="type-heading mt-1">
            {proposal.client.company || proposal.client.name || "New proposal"}
          </h1>
          <p className="type-small mt-1 text-muted-foreground tabular-nums">{proposal.number}</p>
        </div>

        <div
          role="group"
          aria-label="View"
          className="flex items-center gap-1 rounded-[12px] bg-secondary p-1"
        >
          <TabButton active={tab === "build"} onClick={() => setTab("build")}>
            Edit
          </TabButton>
          <TabButton active={tab === "doc"} onClick={() => setTab("doc")}>
            Client view
          </TabButton>
        </div>
      </div>

      {tab === "doc" ? (
        <div className="mt-8">
          <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
            <p className="type-small min-w-60 flex-1 text-muted-foreground">
              This is what the client sees. Print it to save it as a PDF.
            </p>
            <SaveButton state={state} onSave={onSave} />
            <button type="button" onClick={() => window.print()} className="btn btn-primary">
              <Printer className="size-4" aria-hidden="true" />
              Print or save PDF
            </button>
          </div>
          <div className="print-area">
            <ProposalDocument proposal={proposal} totals={totals} createdAt={saved.createdAt} />
          </div>
        </div>
      ) : (
        <div className="mt-10 grid items-start gap-x-14 gap-y-10 pb-28 lg:grid-cols-[minmax(0,1fr)_340px] lg:pb-0">
          <div className="min-w-0">
            <Card title="Client" hint="Carried over from the enquiry where there was one.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Company / brand">
                  <Text
                    value={proposal.client.company}
                    onChange={(v) => edit((d) => ({ ...d, client: { ...d.client, company: v } }))}
                  />
                </Field>
                <Field label="Contact person">
                  <Text
                    value={proposal.client.name}
                    onChange={(v) => edit((d) => ({ ...d, client: { ...d.client, name: v } }))}
                  />
                </Field>
                <Field label="Email">
                  <Text
                    type="email"
                    value={proposal.client.email}
                    onChange={(v) => edit((d) => ({ ...d, client: { ...d.client, email: v } }))}
                  />
                </Field>
                <Field label="Phone / WhatsApp">
                  <Text
                    value={proposal.client.phone}
                    onChange={(v) => edit((d) => ({ ...d, client: { ...d.client, phone: v } }))}
                  />
                </Field>
                <Field label="Country" hint="Sets the currency this is quoted in.">
                  <Select
                    value={proposal.client.country}
                    onChange={(v) =>
                      edit((d) => {
                        const currency = currencyFor(v);
                        return {
                          ...d,
                          client: { ...d.client, country: v as Proposal["client"]["country"] },
                          pricing: { ...d.pricing, currency, rate: rateFor(currency) },
                        };
                      })
                    }
                    options={COUNTRIES.map(([code, name]) => [code, name])}
                  />
                </Field>
                <Field label="Current website or app">
                  <Text
                    value={proposal.client.site}
                    onChange={(v) => edit((d) => ({ ...d, client: { ...d.client, site: v } }))}
                  />
                </Field>
                <Field label="Timeline">
                  <Select
                    value={proposal.client.timeline}
                    onChange={(v) =>
                      edit((d) => ({
                        ...d,
                        client: { ...d.client, timeline: v as Proposal["client"]["timeline"] },
                      }))
                    }
                    options={[["", "Not set"], ...TIMELINES.map((t) => [t, t] as [string, string])]}
                  />
                </Field>
                <Field label="Project title">
                  <Text
                    value={proposal.client.title}
                    onChange={(v) => edit((d) => ({ ...d, client: { ...d.client, title: v } }))}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="What the client asked for">
                    <textarea
                      value={proposal.client.brief}
                      onChange={(e) =>
                        edit((d) => ({ ...d, client: { ...d.client, brief: e.target.value } }))
                      }
                      rows={4}
                      className={`${adminField} resize-y`}
                    />
                  </Field>
                </div>
              </div>
            </Card>

            <Card title="What we're building" hint="Relevant scope groups open below.">
              <div className="flex flex-wrap gap-2">
                {PROJECT_TYPES.filter((t) => t !== "Not sure yet").map((type) => {
                  const on = proposal.services.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        edit((d) => ({
                          ...d,
                          services: on
                            ? d.services.filter((s) => s !== type)
                            : [...d.services, type],
                        }))
                      }
                      className={`type-small min-h-11 rounded-[10px] border px-4 transition-colors duration-200 hover:border-foreground ${
                        on ? "border-foreground bg-foreground text-background" : "border-input"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5">
                <p className="type-small mb-3 font-medium">Start from a typical build</p>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className="type-small min-h-11 rounded-[10px] bg-secondary px-4 transition-colors hover:bg-border"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            <Card
              title="Scope and platforms"
              hint="Rates come from your rate card. Change one here and it applies to this proposal only."
            >
              <div className="border-t border-border">
                {SCOPE_GROUPS.map((group) => (
                  <Group
                    key={group.id}
                    name={group.name}
                    items={group.items}
                    relevant={group.services.some((s) => proposal.services.includes(s))}
                    proposal={proposal}
                    card={card}
                    money={money}
                    edit={edit}
                  />
                ))}
              </div>
            </Card>

            <Card title="Monthly care plan" hint="Billed every month after handover.">
              <div>
                {CARE_ITEMS.map((item, i) => {
                  const on = proposal.care.includes(item.key);
                  return (
                    <ItemRow
                      key={item.key}
                      item={item}
                      first={i === 0}
                      on={on}
                      qty={null}
                      price={unitPrice(item.key, proposal, card)}
                      rate={proposal.pricing.rate}
                      currency={proposal.pricing.currency}
                      onToggle={() =>
                        edit((d) => ({
                          ...d,
                          care: on ? d.care.filter((k) => k !== item.key) : [...d.care, item.key],
                        }))
                      }
                      onQty={() => {}}
                      onPrice={(usd) =>
                        edit((d) => ({ ...d, overrides: { ...d.overrides, [item.key]: usd } }))
                      }
                    />
                  );
                })}
              </div>
            </Card>

            <Card title="Price and terms" hint="Currency, adjustments and the payment split.">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Currency">
                  <Text
                    value={proposal.pricing.currency}
                    onChange={(v) =>
                      edit((d) => ({
                        ...d,
                        pricing: { ...d.pricing, currency: v.toUpperCase().slice(0, 3) },
                      }))
                    }
                  />
                </Field>
                <Field label="Rate per 1 USD">
                  <Num
                    value={proposal.pricing.rate}
                    step={0.01}
                    onChange={(v) =>
                      edit((d) => ({ ...d, pricing: { ...d.pricing, rate: Math.max(0.0001, v) } }))
                    }
                  />
                </Field>
                <Field label="Discount %">
                  <Num
                    value={proposal.pricing.discount}
                    onChange={(v) =>
                      edit((d) => ({ ...d, pricing: { ...d.pricing, discount: clamp(v) } }))
                    }
                  />
                </Field>
                <Field label="Rush delivery %">
                  <Num
                    value={proposal.pricing.rush}
                    onChange={(v) =>
                      edit((d) => ({ ...d, pricing: { ...d.pricing, rush: clamp(v) } }))
                    }
                  />
                </Field>
                <Field label="Tax / GST %">
                  <Num
                    value={proposal.pricing.tax}
                    onChange={(v) =>
                      edit((d) => ({ ...d, pricing: { ...d.pricing, tax: clamp(v) } }))
                    }
                  />
                </Field>
                <Field label="Quote valid for (days)">
                  <Num
                    value={proposal.pricing.validityDays}
                    onChange={(v) =>
                      edit((d) => ({
                        ...d,
                        pricing: {
                          ...d.pricing,
                          validityDays: Math.min(365, Math.max(1, Math.round(v))),
                        },
                      }))
                    }
                  />
                </Field>
                <div className="sm:col-span-2 lg:col-span-3">
                  <Field label="Delivery timeline">
                    <Text
                      value={proposal.pricing.delivery}
                      placeholder={`${totals.suggestedWeeks} weeks from advance`}
                      onChange={(v) =>
                        edit((d) => ({ ...d, pricing: { ...d.pricing, delivery: v } }))
                      }
                    />
                  </Field>
                </div>
              </div>

              <div className="mt-8">
                <p className="type-small mb-3 font-medium">Payment schedule</p>
                <div className="flex flex-col gap-2">
                  {proposal.pricing.milestones.map((stage, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-[minmax(0,1fr)_84px_44px] items-center gap-2"
                    >
                      <Text
                        label={`Name of stage ${i + 1}`}
                        value={stage.label}
                        onChange={(v) =>
                          edit((d) => {
                            d.pricing.milestones[i]!.label = v;
                            return d;
                          })
                        }
                      />
                      <Num
                        label={`Percent due at stage ${i + 1}`}
                        value={stage.pct}
                        onChange={(v) =>
                          edit((d) => {
                            d.pricing.milestones[i]!.pct = clamp(v);
                            return d;
                          })
                        }
                      />
                      <button
                        type="button"
                        disabled={proposal.pricing.milestones.length < 2}
                        onClick={() =>
                          edit((d) => {
                            d.pricing.milestones.splice(i, 1);
                            return d;
                          })
                        }
                        aria-label={`Remove stage ${i + 1}`}
                        className="grid h-11 place-items-center rounded-[10px] text-muted-foreground transition-colors hover:bg-destructive/8 hover:text-destructive disabled:opacity-40"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
                {Math.abs(totals.milestoneTotal - 100) > 0.01 && (
                  <p role="status" className="type-small mt-3 text-destructive">
                    Stages add up to {totals.milestoneTotal}%. Adjust them to total 100%.
                  </p>
                )}
                {proposal.pricing.milestones.length < 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      edit((d) => {
                        d.pricing.milestones.push({ label: "Further stage", pct: 0 });
                        return d;
                      })
                    }
                    className="type-small mt-3 min-h-11 rounded-[10px] bg-secondary px-4 transition-colors hover:bg-border"
                  >
                    Add a stage
                  </button>
                )}
              </div>

              <div className="mt-8">
                <Field label="Notes for the client" hint="Appears above the terms on the proposal.">
                  <textarea
                    value={proposal.notes}
                    onChange={(e) => edit((d) => ({ ...d, notes: e.target.value }))}
                    rows={3}
                    className={`${adminField} resize-y`}
                  />
                </Field>
              </div>
            </Card>
          </div>

          <aside
            aria-label="Price summary"
            className="rounded-[18px] bg-card p-6 lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto"
          >
            <p className="type-small text-muted-foreground">Project total</p>
            <p className="type-title mt-1 text-[2.5rem]! tabular-nums" aria-live="polite">
              {totals.itemCount ? money(totals.totalUsd) : "—"}
            </p>
            <p className="type-small mt-2 text-muted-foreground">
              {totals.itemCount
                ? `${totals.itemCount} item${totals.itemCount > 1 ? "s" : ""}, about ${totals.suggestedWeeks} week${totals.suggestedWeeks > 1 ? "s" : ""}`
                : "Tick scope items or start from a typical build."}
            </p>

            <dl className="type-small mt-6 flex flex-col gap-2 border-t border-border pt-5">
              <Row label="Scope subtotal" value={money(totals.subtotalUsd)} />
              {totals.discountUsd > 0 && (
                <Row
                  label={`Discount ${proposal.pricing.discount}%`}
                  value={`−${money(totals.discountUsd)}`}
                  tone="copper"
                />
              )}
              {totals.rushUsd > 0 && (
                <Row label={`Rush ${proposal.pricing.rush}%`} value={money(totals.rushUsd)} />
              )}
              {totals.taxUsd > 0 && (
                <Row label={`Tax ${proposal.pricing.tax}%`} value={money(totals.taxUsd)} />
              )}
              <Row label="Project total" value={money(totals.totalUsd)} strong />
              {totals.monthlyUsd > 0 && (
                <Row label="Care plan, monthly" value={money(totals.monthlyUsd)} />
              )}
            </dl>

            <dl className="type-small mt-5 flex flex-col gap-2 border-t border-border pt-5">
              {totals.schedule.map((stage) => (
                <div key={stage.label} className="flex justify-between gap-3">
                  <dt className="truncate text-muted-foreground">
                    {stage.label} ({stage.pct}%)
                  </dt>
                  <dd className="whitespace-nowrap tabular-nums">{money(stage.amountUsd)}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-7 hidden flex-col gap-3 lg:flex">
              <SaveButton state={state} onSave={onSave} full />
              <button
                type="button"
                onClick={() => setTab("doc")}
                className="btn btn-secondary w-full"
              >
                Open client view
              </button>
            </div>
            <p className="mt-5 text-sm leading-normal text-muted-foreground">
              Totals are stored in US dollars, so the list stays comparable whatever currency a
              proposal was quoted in.
            </p>
          </aside>

          {/* On a phone the total and Save stay in reach while the form scrolls. */}
          <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
            <p className="min-w-0">
              <span className="block text-sm text-muted-foreground">Project total</span>
              <span className="type-subheading block truncate tabular-nums">
                {totals.itemCount ? money(totals.totalUsd) : "—"}
              </span>
            </p>
            <SaveButton state={state} onSave={onSave} />
          </div>
        </div>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- scope group */

function Group({
  name,
  items,
  relevant,
  proposal,
  card,
  money,
  edit,
}: {
  name: string;
  items: readonly ScopeItem[];
  relevant: boolean;
  proposal: Proposal;
  card: RateCard;
  money: (usd: number) => string;
  edit: (change: (draft: Proposal) => Proposal) => void;
}) {
  const picked = items.filter((i) => proposal.items[i.key]);
  const [open, setOpen] = useState(relevant || picked.length > 0);
  const subtotal = picked.reduce(
    (a, i) => a + unitPrice(i.key, proposal, card) * (proposal.items[i.key] ?? 1),
    0,
  );

  return (
    <div className="border-b border-border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="group flex min-h-14 w-full items-center gap-3 rounded-md py-3 text-left"
      >
        <ChevronRight
          className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-90" : ""}`}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 font-display font-medium">
          {name}
          {relevant && (
            <span className="ml-2.5 font-sans text-sm font-normal text-copper-ink">Suggested</span>
          )}
        </span>
        <span className="type-small shrink-0 text-right text-muted-foreground tabular-nums">
          {picked.length ? (
            <>
              <span className="text-foreground">{picked.length} picked</span>
              <span className="ml-3 hidden sm:inline">{money(subtotal)}</span>
            </>
          ) : (
            `${items.length} options`
          )}
        </span>
      </button>

      {open && (
        <div className="pb-4">
          {items.map((item, i) => (
            <ItemRow
              key={item.key}
              item={item}
              first={i === 0}
              on={Boolean(proposal.items[item.key])}
              qty={proposal.items[item.key] ?? 1}
              price={unitPrice(item.key, proposal, card)}
              rate={proposal.pricing.rate}
              currency={proposal.pricing.currency}
              onToggle={() =>
                edit((d) => {
                  if (d.items[item.key]) delete d.items[item.key];
                  else d.items[item.key] = 1;
                  return d;
                })
              }
              onQty={(qty) =>
                edit((d) => {
                  d.items[item.key] = qty;
                  return d;
                })
              }
              onPrice={(usd) =>
                edit((d) => ({ ...d, overrides: { ...d.overrides, [item.key]: usd } }))
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ItemRow({
  item,
  first,
  on,
  qty,
  price,
  rate,
  currency,
  onToggle,
  onQty,
  onPrice,
}: {
  item: ScopeItem;
  first: boolean;
  on: boolean;
  qty: number | null;
  price: number;
  rate: number;
  currency: string;
  onToggle: () => void;
  onQty: (qty: number) => void;
  onPrice: (usd: number) => void;
}) {
  return (
    <div
      className={`grid grid-cols-[24px_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 rounded-[10px] px-3 py-3 transition-colors duration-200 sm:grid-cols-[24px_minmax(0,1fr)_144px_136px] ${
        first ? "" : "mt-0.5"
      } ${on ? "bg-secondary" : "hover:bg-secondary/50"}`}
    >
      <input
        type="checkbox"
        checked={on}
        onChange={onToggle}
        id={`item-${item.key}`}
        className="size-5 cursor-pointer accent-brand"
      />
      <label htmlFor={`item-${item.key}`} className="min-w-0 cursor-pointer">
        <span className="block font-medium leading-snug">{item.label}</span>
        <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{item.note}</span>
      </label>

      {qty === null ? (
        <span className="hidden sm:block" />
      ) : (
        <div
          className={`col-start-2 flex items-center gap-2 sm:col-start-3 ${on ? "" : "max-sm:hidden"}`}
        >
          <input
            type="number"
            min={1}
            value={qty}
            disabled={!on}
            onChange={(e) => onQty(Math.max(1, Math.round(Number(e.target.value) || 1)))}
            aria-label={`Quantity for ${item.label}`}
            className={`${adminField} w-16! px-2! text-right tabular-nums`}
          />
          <span className="truncate text-sm text-muted-foreground">{item.unit}</span>
        </div>
      )}

      <div
        className={`col-start-2 flex items-center gap-2 sm:col-start-4 ${on ? "" : "max-sm:hidden"}`}
      >
        <span className="text-sm text-muted-foreground">{currency}</span>
        <input
          type="number"
          min={0}
          value={Math.round(price * rate)}
          disabled={!on}
          onChange={(e) => onPrice(Math.max(0, Number(e.target.value) || 0) / rate)}
          aria-label={`Rate for ${item.label}`}
          className={`${adminField} px-2! text-right tabular-nums max-sm:max-w-36`}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- small pieces */

function Card({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border py-9 first:border-t-0 first:pt-0">
      <h2 className="type-heading text-2xl!">{title}</h2>
      <p className="type-small mb-6 mt-1 text-muted-foreground">{hint}</p>
      {children}
    </section>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="type-small font-medium">
        {label}
        {hint && <span className="ml-2 font-normal text-muted-foreground">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Text({
  value,
  onChange,
  type = "text",
  placeholder,
  label,
}: {
  /** Only for a field with no visible label of its own. */
  label?: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      className={adminField}
    />
  );
}

function Num({
  value,
  onChange,
  step = 1,
  label,
}: {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
}) {
  return (
    <input
      type="number"
      value={value}
      step={step}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
      className={`${adminField} text-right tabular-nums`}
    />
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${adminField} field-select`}
    >
      {options.map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </select>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`type-small min-h-10 rounded-[9px] px-4 font-medium transition-colors duration-200 ${
        active ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function SaveButton({
  state,
  onSave,
  full,
}: {
  state: "clean" | "dirty" | "saving" | "error";
  onSave: () => void;
  full?: boolean;
}) {
  const label =
    state === "saving"
      ? "Saving…"
      : state === "clean"
        ? "Saved"
        : state === "error"
          ? "Try again"
          : "Save changes";
  return (
    <button
      type="button"
      onClick={onSave}
      disabled={state === "saving" || state === "clean"}
      className={`btn ${state === "error" || state === "clean" ? "btn-secondary" : "btn-primary"} ${full ? "w-full" : ""}`}
    >
      {state === "saving" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {state === "clean" && <Check className="size-4" aria-hidden="true" />}
      {label}
    </button>
  );
}

function Row({
  label,
  value,
  strong,
  tone,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: "copper";
}) {
  return (
    <div
      className={`flex justify-between gap-3 ${strong ? "font-medium" : "text-muted-foreground"}`}
    >
      <dt>{label}</dt>
      <dd
        className={`whitespace-nowrap tabular-nums ${
          tone === "copper" ? "text-copper-ink" : "text-foreground"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));
