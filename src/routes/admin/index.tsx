import { useState } from "react";
import { createFileRoute, redirect, useRouter, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Trash2 } from "lucide-react";
import { AdminNotice, PipelineSkeleton } from "@/components/admin/ui";
import {
  loadWorkspace,
  createProposal,
  setProposalStatus,
  deleteProposal,
} from "@/lib/proposal.functions";
import { PROPOSAL_STATUSES, STATUS_LABELS, formatUsd, type ProposalStatus } from "@/lib/proposal";

export const Route = createFileRoute("/admin/")({
  loader: async () => {
    const result = await loadWorkspace();
    if (!result.ok && result.reason === "auth") throw redirect({ to: "/admin/login" });
    return result;
  },
  component: Dashboard,
  pendingComponent: PipelineSkeleton,
});

function Dashboard() {
  const result = Route.useLoaderData();
  const router = useRouter();
  const create = useServerFn(createProposal);
  const setStatus = useServerFn(setProposalStatus);
  const remove = useServerFn(deleteProposal);
  const [busy, setBusy] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");
  const [problem, setProblem] = useState("");

  if (!result.ok) {
    return <AdminNotice title="The proposal area isn’t ready" message={result.message} />;
  }

  const { proposals, enquiries, nextNumber } = result.data;
  const open = proposals.filter((p) => p.status === "draft" || p.status === "sent");
  const won = proposals.filter((p) => p.status === "accepted");
  const sum = (rows: typeof proposals) => rows.reduce((a, p) => a + p.totalUsd, 0);
  const enquiriesWithoutProposal = enquiries.filter(
    (e) => !proposals.some((p) => p.enquiryId === e.id),
  );

  async function startProposal(enquiryId: string) {
    setBusy(enquiryId || "new");
    setProblem("");
    const created = await create({ data: { enquiryId } }).catch(() => null);
    setBusy("");
    if (created?.ok) {
      await router.navigate({ to: "/admin/proposals/$id", params: { id: created.data.id } });
    } else {
      setProblem("The proposal wasn’t created. Check your connection and try again.");
    }
  }

  async function changeStatus(id: string, status: string) {
    setProblem("");
    const result = await setStatus({ data: { id, status } }).catch(() => null);
    if (!result?.ok) setProblem("The status wasn’t changed. Check your connection and try again.");
    await router.invalidate();
  }

  async function removeProposal(id: string) {
    if (confirmDelete !== id) {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete((current) => (current === id ? "" : current)), 5000);
      return;
    }
    setConfirmDelete("");
    setProblem("");
    const result = await remove({ data: { id } }).catch(() => null);
    if (!result?.ok)
      setProblem("The proposal wasn’t deleted. Check your connection and try again.");
    await router.invalidate();
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h1 className="type-title">Proposals</h1>
        <button
          type="button"
          onClick={() => startProposal("")}
          disabled={busy !== ""}
          className="btn btn-primary"
        >
          {busy === "new" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          New proposal
          <span className="sr-only">, number {nextNumber}</span>
        </button>
      </div>

      {problem && (
        <p role="alert" className="mt-6 rounded-[10px] bg-destructive/6 px-5 py-4 text-destructive">
          {problem}
        </p>
      )}

      <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 border-y border-border py-8 lg:grid-cols-4">
        <Figure label="Open value" value={formatUsd(sum(open))} note={`${open.length} open`} />
        <Figure
          label="Accepted value"
          value={formatUsd(sum(won))}
          note={`${won.length} accepted`}
        />
        <Figure label="All proposals" value={String(proposals.length)} />
        <Figure
          label="Win rate"
          value={proposals.length ? `${Math.round((won.length / proposals.length) * 100)}%` : "—"}
        />
      </dl>

      {enquiriesWithoutProposal.length > 0 && (
        <section aria-labelledby="waiting" className="mt-14">
          <h2 id="waiting" className="type-heading">
            Enquiries waiting for a quote
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Straight from the contact form. Starting a proposal copies the client&apos;s details and
            loads the typical build for what they asked for.
          </p>
          <ul className="mt-6 border-t border-border">
            {enquiriesWithoutProposal.slice(0, 12).map((e) => (
              <li
                key={e.id}
                className="grid gap-x-8 gap-y-3 border-b border-border py-5 md:grid-cols-[1.3fr_1.5fr_1fr_auto] md:items-center"
              >
                <div className="min-w-0">
                  <p className="font-medium">{e.company || e.name}</p>
                  <p className="type-small truncate text-muted-foreground">{e.email}</p>
                </div>
                <p className="type-small">{e.services.join(", ") || "Nothing chosen"}</p>
                <p className="type-small text-muted-foreground">
                  <span className="block text-foreground">{e.budget || "No budget given"}</span>
                  {shortDate(e.createdAt)}
                </p>
                <button
                  type="button"
                  onClick={() => startProposal(e.id)}
                  disabled={busy !== ""}
                  className="btn btn-secondary h-11! justify-self-start"
                >
                  {busy === e.id && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                  Create proposal
                  <span className="sr-only"> for {e.company || e.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="all" className="mt-14">
        <h2 id="all" className="type-heading">
          All proposals
        </h2>
        {proposals.length === 0 ? (
          <p className="mt-4 max-w-md text-muted-foreground">
            Nothing quoted yet. Start one from an enquiry above, or choose New proposal to write one
            from scratch.
          </p>
        ) : (
          <ul className="mt-6 border-t border-border">
            {proposals.map((p) => {
              const client = p.client.company || p.client.name || "No client yet";
              return (
                <li
                  key={p.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 border-b border-border py-5 md:grid-cols-[minmax(0,2fr)_minmax(0,0.8fr)_9.5rem_minmax(0,0.7fr)_auto]"
                >
                  <div className="min-w-0">
                    <Link
                      to="/admin/proposals/$id"
                      params={{ id: p.id }}
                      className="link-inline font-medium"
                    >
                      {client}
                    </Link>
                    <p className="type-small truncate text-muted-foreground">
                      <span className="tabular-nums">{p.number}</span>
                      {p.client.title && `, ${p.client.title}`}
                    </p>
                  </div>
                  <p className="text-right font-medium tabular-nums md:text-left">
                    {formatUsd(p.totalUsd)}
                  </p>
                  <select
                    value={p.status}
                    onChange={(e) => void changeStatus(p.id, e.target.value)}
                    aria-label={`Status of ${p.number}`}
                    className={`field field-select [--field-h:2.75rem] max-md:max-w-44 ${statusClass(p.status)}`}
                  >
                    {PROPOSAL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <p className="type-small text-muted-foreground max-md:hidden">
                    {shortDate(p.updatedAt)}
                  </p>
                  <button
                    type="button"
                    onClick={() => void removeProposal(p.id)}
                    className={`type-small flex h-11 min-w-24 items-center justify-end gap-2 rounded-[10px] transition-colors hover:text-destructive ${
                      confirmDelete === p.id
                        ? "font-medium text-destructive"
                        : "text-muted-foreground"
                    }`}
                    aria-label={
                      confirmDelete === p.id ? `Confirm deleting ${p.number}` : `Delete ${p.number}`
                    }
                  >
                    {confirmDelete === p.id ? (
                      "Delete it?"
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

function Figure({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <dt className="type-small text-muted-foreground">{label}</dt>
      <dd className="mt-1">
        <span className="type-heading block tabular-nums">{value}</span>
        {note && <span className="type-small text-muted-foreground">{note}</span>}
      </dd>
    </div>
  );
}

function statusClass(status: ProposalStatus) {
  if (status === "accepted") return "text-brand";
  if (status === "sent") return "text-copper-ink";
  if (status === "declined") return "text-destructive";
  return "";
}

function shortDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}
