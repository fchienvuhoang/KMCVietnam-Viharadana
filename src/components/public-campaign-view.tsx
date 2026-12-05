"use client";

import { CircleCheck, Download, ArrowDownLeft, ArrowUpRight, HeartHandshake, Info, Link2, Loader2, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PublicCampaignData, PublicCampaignTransaction } from "@/lib/public-campaign";
import { downloadElementAsPng } from "@/lib/download-element-image";
import { normalizeTransferText } from "@/lib/text";

const statusLabels = {
  ACTIVE: "Đang chạy",
  PAUSED: "Tạm dừng",
  COMPLETED: "Hoàn tất",
};

const statusClassNames = {
  ACTIVE: "border-[#9fd3bd] bg-[#effaf5] text-[#256b52]",
  PAUSED: "border-amber-200 bg-amber-50 text-amber-700",
  COMPLETED: "border-[#dbc7d1] bg-[#fbf6f8] text-[#725967]",
};

export function PublicCampaignView({ data }: { data: PublicCampaignData }) {
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState<PublicCampaignTransaction | null>(null);
  const [selectedBillId, setSelectedBillId] = useState<string | null>(null);
  const normalizedQuery = normalizeTransferText(query);

  const filteredTransactions = useMemo(() => {
    return data.transactions.filter((transaction) => {
      const type = transaction.creditAmount > 0 ? "INCOME" : transaction.outflowType;
      return (filter === "ALL" || type === filter) && (!normalizedQuery || normalizeTransferText(
        `${transaction.description} ${transaction.refundLinks.map((link) => link.description).join(" ")}`,
      ).includes(normalizedQuery));
    }).sort(compareTransactionNewestFirst);
  }, [data.transactions, normalizedQuery, filter]);

  return (
    <div className="min-h-screen bg-[#f8f6f8] text-[#2d1726]">
      <header className="relative isolate overflow-hidden border-b border-[#eadde4] bg-[#f7eff3]">
        <Image src="/assets/dhamma-celestial-mangosteen-painted.jpg" alt="" fill priority sizes="100vw" className="object-cover object-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#fcf9fb] via-[#fcf9fb]/90 to-[#fcf9fb]/30" />
        <div className="relative mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Image src="/assets/kmc-vietnam-mark.svg" alt="KMCVietnam" width={40} height={40} className="rounded-full border border-white bg-white shadow-sm" />
              <div>
                <p className="text-xs font-bold tracking-wide text-[#4c173b]">KMCVietnam · Vihāradāna</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#8f6d7e]">Dāna puñña · Thiện pháp bố thí</p>
              </div>
            </div>
            <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClassNames[data.status]}`}>
              {statusLabels[data.status]}
            </span>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
            <span className="w-fit shrink-0 rounded-lg border border-[#e4ccda] bg-white/80 px-2.5 py-1 font-mono text-xs font-semibold text-[#8a3b63]">{data.code}</span>
            <div className="min-w-0">
              <h1 className="break-words text-xl font-bold leading-snug tracking-tight text-[#421b34] sm:text-2xl">{data.name}</h1>
              {data.description ? <p className="mt-1.5 max-w-3xl whitespace-pre-wrap text-sm leading-5 text-[#796372]">{data.description}</p> : null}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:px-6 sm:py-5">
        <section aria-label="Tổng quan tịnh tài" className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#e8dce3] bg-white shadow-[0_4px_20px_rgba(76,23,59,0.04)] sm:grid-cols-3 lg:grid-cols-6">
          <div className="flex min-w-0 flex-col justify-center bg-[#4c173b] px-4 py-3 text-white">
            <p className="text-[11px] text-[#eacbdc]">Tịnh tài hiện còn</p>
            <p className="mt-1 break-words text-xl font-bold tracking-tight tabular-nums">{money(data.balance)}</p>
          </div>
          <SummaryStat label="Hùn phước sau hoàn lại" value={money(data.income)} tone="jade" />
          <SummaryStat label="Đã cúng dường" value={money(data.expenses)} tone="gold" />
          <SummaryStat label="Chi phí SMS" value={money(data.smsFees)} tone="dark" />
          <SummaryStat label="Đã hoàn lại" value={money(data.refunds)} tone="dark" />
          <SummaryStat label="Lượt hùn phước" value={data.transactionCount.toLocaleString("vi-VN")} tone="dark" />
        </section>
        {data.bills.some((bill) => !bill.transactionId) ? (
          <section className="mb-5 rounded-2xl border border-[#e8dce3] bg-white p-3 shadow-[0_4px_20px_rgba(76,23,59,0.03)] sm:p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#4a1838]">Bill chưa gắn khoản cúng dường</h2>
                <p className="mt-1 text-xs text-[#78636f]">
                  {data.bills.filter((bill) => !bill.transactionId).length.toLocaleString("vi-VN")} hình ảnh minh bạch của thiện pháp
                </p>
              </div>
            </div>
            <div className="-mx-1 mt-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {data.bills.filter((bill) => !bill.transactionId).map((bill, index) => (
                <button
                  key={bill.id}
                  type="button"
                  onClick={() => setSelectedBillId(bill.id)}
                  className="group w-28 shrink-0 snap-start overflow-hidden rounded-lg border border-[#e8b8cc] bg-[#fff8fb] text-left shadow-sm transition hover:border-[#cf7da1] hover:shadow-md sm:w-auto"
                  aria-label={`Xem bill chuyển tiền số ${index + 1}`}
                >
                  <span className="relative block h-32 overflow-hidden bg-zinc-100 sm:h-auto sm:aspect-[3/4]">
                    <Image
                      src={`/thien-phap/media/${bill.id}`}
                      alt={`Bill chuyển tiền số ${index + 1} của thiện pháp ${data.code}`}
                      fill
                      unoptimized
                      sizes="(max-width: 639px) 112px, (max-width: 1023px) 33vw, 25vw"
                      className="object-contain transition duration-300 group-hover:scale-[1.02]"
                    />
                  </span>
                  <span className="block truncate px-3 py-2 text-xs font-medium text-[#624b59]">
                    Bill {index + 1}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section className="rounded-2xl border border-[#e8dce3] bg-white p-3 shadow-[0_4px_20px_rgba(76,23,59,0.03)] sm:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f6edf2] text-[#8a3b63]">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-bold leading-6 text-[#4a1838]">
                  Giao dịch thu chi
                </h2>
                <p className="mt-1 text-xs text-[#78636f]">
                  {filteredTransactions.length.toLocaleString("vi-VN")} / {data.transactions.length.toLocaleString("vi-VN")} giao dịch công khai
                </p>
              </div>
            </div>
            <div className="relative w-full sm:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#9b7c8b]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Tìm giao dịch"
                placeholder="Tìm phương danh, nội dung…"
                className="min-h-10 w-full rounded-xl border border-[#e8dce3] bg-[#faf8fa] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#b63f70] focus:ring-2 focus:ring-[#f8dce8]"
              />
            </div>
          </div>

          <div className="mt-3 flex gap-1 overflow-x-auto border-t border-[#f1e8ed] pt-3 pb-1" role="group" aria-label="Lọc loại giao dịch">
            {[["ALL", "Tất cả"], ["INCOME", "Hùn phước"], ["DONATION", "Cúng dường"], ["SMS_FEE", "Chi phí SMS"], ["REFUND", "Hoàn lại"]].map(([value, label]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a3b63] ${filter === value ? "bg-[#4c173b] text-white" : "text-[#796372] hover:bg-[#f6edf2]"}`}>{label}</button>
            ))}
          </div>

          <div className="mt-2 divide-y divide-[#f1e8ed] md:hidden">
            {filteredTransactions.map((transaction, index) => (
              <PublicTransactionCard
                key={transaction.id}
                transaction={transaction}
                index={index + 1}
                onViewDetails={() => setSelectedTransaction(transaction)}
              />
            ))}
            {filteredTransactions.length === 0 ? <EmptyState /> : null}
          </div>

          <div className="mt-2 hidden overflow-hidden rounded-xl border border-[#eee5ea] md:block">
            <div className="max-h-[70vh] overflow-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-[#f8f4f6] text-[11px] text-[#684e5b]">
                  <tr>
                    <th className="px-4 py-2">Ngày</th>
                    <th className="px-4 py-2">Phương danh / Nội dung</th>
                    <th className="px-4 py-2">Loại</th>
                    <th className="px-4 py-2 text-right">Số tiền</th>
                    <th className="px-4 py-2 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f3dfe7] bg-white">
                  {filteredTransactions.map((transaction) => (
                    <PublicTransactionRow
                      key={transaction.id}
                      transaction={transaction}
                      onViewDetails={() => setSelectedTransaction(transaction)}
                    />
                  ))}
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <EmptyState />
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <p className="flex items-start gap-2 px-1 text-[11px] leading-5 text-[#88717e]">
          <Info className="mt-1 h-3 w-3 shrink-0" />
          Hoàn lại là khoản chuyển trả cho thí chủ để tác ý lại hoặc do chuyển nhầm thiện pháp. Chi phí SMS được tính riêng và trừ vào tịnh tài hiện còn.
        </p>
        <footer className="pb-2 text-center text-[10px] tracking-wide text-[#a08b97]">KMCVietnam · Hoan hỷ tùy hỷ mọi thiện tâm</footer>
      </main>

      {selectedTransaction ? (
        <TransactionReceiptModal
          campaignName={data.name}
          campaignCode={data.code}
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      ) : null}
      {selectedBillId ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh bill chuyển tiền"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedBillId(null);
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedBillId(null)}
            aria-label="Đóng ảnh bill"
            className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-700 shadow-lg"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="relative h-full max-h-[90vh] w-full max-w-4xl">
            <Image
              src={`/thien-phap/media/${selectedBillId}`}
              alt="Bill chuyển tiền được phóng lớn"
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PublicTransactionCard({
  transaction,
  index,
  onViewDetails,
}: {
  transaction: PublicCampaignTransaction;
  index: number;
  onViewDetails?: () => void;
}) {
  const meta = transactionMeta(transaction);

  return (
    <article
      className="group cursor-pointer py-2.5 outline-none transition hover:bg-[#fcf9fb] focus-visible:ring-2 focus-visible:ring-[#8a3b63]"
      role="button" tabIndex={0} onClick={onViewDetails}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onViewDetails?.(); } }}
      aria-label={`Xem giao dịch ${index}: ${transaction.description}`}
    >
      <div className="flex items-start gap-2.5">
        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${meta.cardHeaderClassName} ${meta.amountClassName}`}>
          {transaction.creditAmount > 0 ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[10px] text-[#8d7884]">{dateOnly(transaction.transactionDate)}</span>
            <span className={`shrink-0 text-sm font-bold tabular-nums ${meta.amountClassName}`}>{transaction.creditAmount > 0 ? "+" : "−"}{money(meta.amount)}</span>
          </div>
          <p className="mt-0.5 line-clamp-2 break-words text-[13px] font-medium leading-5 text-[#3c2b35]">{transaction.description}</p>
          <span className={`mt-1 inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium ${meta.className}`}>{meta.label}</span>
          <RefundRelationship transaction={transaction} />
        </div>
      </div>
    </article>
  );
}

function PublicTransactionRow({
  transaction,
  onViewDetails,
}: {
  transaction: PublicCampaignTransaction;
  onViewDetails: () => void;
}) {
  const meta = transactionMeta(transaction);

  return (
    <tr
      className="cursor-pointer transition-colors even:bg-[#fdfbfc] hover:bg-[#f8f1f5] focus-visible:outline-2 focus-visible:outline-[#8a3b63]"
      onClick={onViewDetails}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onViewDetails();
        }
      }}
      aria-label="Xem chi tiết giao dịch"
    >
      <td className="whitespace-nowrap px-4 py-2 align-top text-[#75616c]">{dateOnly(transaction.transactionDate)}</td>
      <td className="max-w-2xl px-4 py-2 align-top">
        <div className="line-clamp-2 break-words font-medium leading-5 text-[#3c2b35]">{transaction.description}</div>
        <RefundRelationship transaction={transaction} />
      </td>
      <td className="whitespace-nowrap px-4 py-2 align-top">
        <span className={`inline-flex rounded-md border px-2 py-1 text-xs font-medium ${meta.className}`}>
          {meta.label}
        </span>
      </td>
      <td className={`whitespace-nowrap px-4 py-2 text-right align-top font-bold ${meta.amountClassName}`}>
        {money(meta.amount)}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right align-top">
        <button
          type="button"
          onClick={onViewDetails}
          className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100"
        >
          Chi tiết
        </button>
      </td>
    </tr>
  );
}

function TransactionReceiptModal({
  campaignName,
  campaignCode,
  transaction,
  onClose,
}: {
  campaignName: string;
  campaignCode: string;
  transaction: PublicCampaignTransaction;
  onClose: () => void;
}) {
  const receiptRef = useRef<HTMLElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const meta = transactionMeta(transaction);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={receiptRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-receipt-title"
        className="relative max-h-[calc(100vh-2rem)] w-full max-w-[420px] overflow-y-auto rounded-2xl border border-emerald-900/10 bg-[#fffdf7] shadow-2xl"
      >
        <div className="relative p-4 sm:p-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết giao dịch"
            data-image-export-ignore="true"
            className="absolute right-3 top-3 rounded-full bg-white/80 p-2 text-zinc-500 shadow-sm ring-1 ring-zinc-200 transition hover:text-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="pr-9 text-center">
            <span className="mx-auto mb-2 block h-12 w-12 overflow-hidden rounded-full border-2 border-white bg-white shadow-[0_5px_16px_rgba(76,23,59,0.18)]">
              <Image
                src="/assets/kmc-vietnam-mark.svg"
                alt="Logo KMCVietnam-Vihāradāna"
                width={48}
                height={48}
                className="h-full w-full scale-[1.12] object-cover"
              />
            </span>
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CircleCheck className="h-5 w-5" />
            </div>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Chi tiết giao dịch
            </p>
            <h2 id="transaction-receipt-title" className="mt-1 text-base font-semibold leading-5 text-zinc-950">
              {campaignName}
            </h2>
            <p className="mt-1 font-mono text-xs text-zinc-500">{campaignCode}</p>
          </div>

          <div className="my-3 border-t border-dashed border-zinc-300" />

          <div className="text-center">
            <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.className}`}>
              {meta.label}
            </span>
            <div className={`mt-1.5 text-2xl font-bold tracking-tight ${meta.amountClassName}`}>
              {money(meta.amount)}
            </div>
          </div>

          <div className="mt-4 rounded-xl border-2 border-[#b63f70] bg-white/90 p-3.5 shadow-[0_8px_24px_rgba(76,23,59,0.12)]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#b63f70]" />
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#a3315f]">
                Nội dung chuyển khoản
              </div>
            </div>
            <div className="mt-2 whitespace-pre-wrap break-words text-base font-bold leading-6 text-zinc-950">
              {transaction.description}
            </div>
          </div>

          <div className="my-3 border-t border-dashed border-zinc-300" />

          <dl className="rounded-xl border border-white/80 bg-white/72 p-3 text-sm shadow-sm backdrop-blur-[2px]">
            <ReceiptRow label="Ngày giao dịch" value={dateOnly(transaction.transactionDate)} />
          </dl>

          <RefundRelationship transaction={transaction} />

          <div className="mt-4 border-t border-dashed border-zinc-300 pt-3 text-center text-[11px] leading-4 text-zinc-500">
            Thông tin được trích từ danh sách giao dịch công khai
          </div>

          <button
            type="button"
            data-image-export-ignore="true"
            disabled={isDownloading}
            onClick={async () => {
              if (!receiptRef.current) return;
              setIsDownloading(true);
              try {
                await downloadElementAsPng(
                  receiptRef.current,
                  `giao-dich-${campaignCode}-${transaction.id}`,
                );
              } finally {
                setIsDownloading(false);
              }
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#4c173b] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#612149] disabled:cursor-wait disabled:opacity-70"
          >
            {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {isDownloading ? "Đang tạo ảnh..." : "Tải ảnh giao dịch"}
          </button>
        </div>
      </section>
    </div>
  );
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-5">
      <dt className="shrink-0 text-xs text-zinc-500">{label}</dt>
      <dd className="text-right font-medium text-zinc-900">{value}</dd>
    </div>
  );
}

function RefundRelationship({ transaction }: { transaction: PublicCampaignTransaction }) {
  const linkedAmount = transaction.refundLinks.reduce((sum, link) => sum + link.amount, 0);
  const isIncoming = transaction.creditAmount > 0;

  if (isIncoming && linkedAmount <= 0) {
    return null;
  }
  if (!isIncoming && transaction.outflowType !== "REFUND") {
    return null;
  }

  const fullyRefunded = isIncoming &&
    Math.round(linkedAmount * 100) >= Math.round(transaction.creditAmount * 100);

  return (
    <div className={`mt-2 border-l-2 pl-2.5 text-xs leading-5 ${
      fullyRefunded ? "border-rose-400 text-rose-700" : "border-violet-300 text-violet-700"
    }`}>
      <div className="flex items-center gap-1.5 font-semibold">
        {fullyRefunded ? <CircleCheck className="h-3.5 w-3.5 shrink-0" /> : <Link2 className="h-3.5 w-3.5 shrink-0" />}
        {isIncoming
          ? fullyRefunded
            ? `Đã hoàn hết ${money(linkedAmount)}`
            : `Đã hoàn ${money(linkedAmount)} / ${money(transaction.creditAmount)}`
          : linkedAmount > 0
            ? `Đã liên kết ${money(linkedAmount)} / ${money(transaction.debitAmount)}`
            : "Chưa liên kết khoản nhận"}
      </div>
      {transaction.refundLinks.length > 0 ? (
        <ul className="mt-1 space-y-1 text-zinc-600">
          {transaction.refundLinks.map((link, index) => (
            <li key={`${link.transactionDate}-${link.amount}-${index}`} className="break-words">
              {isIncoming ? "Hoàn ngày" : "Hoàn cho khoản nhận ngày"} {dateOnly(link.transactionDate)}: {link.description} ({money(link.amount)})
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function EmptyState() {
  return <div className="px-3 py-10 text-center text-sm text-[#806b76]">Không có giao dịch phù hợp.</div>;
}

function SummaryStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "jade" | "gold" | "dark";
}) {
  const color = tone === "jade" ? "text-[#2d765b]" : tone === "gold" ? "text-[#a93d68]" : "text-[#4a1838]";

  return (
    <div className="min-w-0 border-b border-r border-[#f0e7ed] px-3 py-3 sm:px-4">
      <div className="text-[11px] leading-4 text-[#89717f]">{label}</div>
      <div className={`mt-1.5 break-words text-sm font-semibold tabular-nums ${color}`}>{value}</div>
    </div>
  );
}

function transactionMeta(transaction: PublicCampaignTransaction) {
  if (transaction.creditAmount > 0) {
    return {
      label: "Hùn phước",
      amount: transaction.creditAmount,
      className: "border-[#9fd9c0] bg-[#effbf5] text-[#247257]",
      amountClassName: "text-[#247257]",
      cardHeaderClassName: "bg-[#fff5f9]",
    };
  }

  if (transaction.outflowType === "SMS_FEE") {
    return {
      label: "Chi phí SMS",
      amount: transaction.debitAmount,
      className: "border-slate-300 bg-slate-50 text-slate-700",
      amountClassName: "text-slate-700",
      cardHeaderClassName: "bg-slate-50",
    };
  }

  if (transaction.outflowType === "REFUND") {
    return {
      label: "Hoàn lại",
      amount: transaction.debitAmount,
      className: "border-[#cfb4e8] bg-[#f7f0fd] text-[#7543a0]",
      amountClassName: "text-[#7543a0]",
      cardHeaderClassName: "bg-[#faf5fe]",
    };
  }

  return {
    label: "Cúng dường",
    amount: transaction.debitAmount,
    className: "border-[#e7c27d] bg-[#fff8e9] text-[#9a6417]",
    amountClassName: "text-[#9a6417]",
    cardHeaderClassName: "bg-[#fffaf0]",
  };
}

function compareTransactionNewestFirst(left: PublicCampaignTransaction, right: PublicCampaignTransaction) {
  const dateDifference = new Date(right.transactionDate).getTime() - new Date(left.transactionDate).getTime();
  if (dateDifference !== 0) {
    return dateDifference;
  }

  const createdAtDifference = new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  if (createdAtDifference !== 0) {
    return createdAtDifference;
  }

  return (right.statementRow ?? 0) - (left.statementRow ?? 0);
}

function money(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function dateOnly(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}
