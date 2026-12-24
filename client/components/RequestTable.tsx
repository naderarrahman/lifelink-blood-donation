"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  Eye,
  MapPin,
  Pencil,
  Trash2,
  ChevronDown,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import type { DonationRequest, Profile } from "@/lib/types";
import { BloodBadge, EmptyState, Modal, StatusBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

interface Props {
  items: DonationRequest[];
  profile: Profile;
  mode: "mine" | "all";
  onChanged?: () => void;
}

interface MenuPosition {
  top: number;
  left: number;
}

export function RequestTable({
  items,
  profile,
  mode,
  onChanged,
}: Props) {
  const router = useRouter();

  const [toDelete, setToDelete] = useState<DonationRequest | null>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  const isVolunteer = profile.role === "volunteer";

  const closeMenu = () => {
    setOpenMenu(null);
    setMenuPosition(null);
  };

  const toggleMenu = (
    event: React.MouseEvent<HTMLButtonElement>,
    requestId: string
  ) => {
    if (openMenu === requestId) {
      closeMenu();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const menuHeight = 150;
    const menuWidth = 192;
    const spaceBelow = window.innerHeight - rect.bottom;

    const top =
      spaceBelow < menuHeight + 12
        ? Math.max(8, rect.top - menuHeight - 8)
        : rect.bottom + 8;

    const left = Math.max(
      8,
      Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)
    );

    setMenuPosition({ top, left });
    setOpenMenu(requestId);
  };

  const act = async (
    id: string,
    fn: () => Promise<unknown>,
    successMsg: string
  ): Promise<boolean> => {
    setBusy(id);
    setErr("");
    closeMenu();

    try {
      await fn();
      toast.success(successMsg);
      onChanged?.();
      return true;
    } catch (error) {
      const message = errMsg(error, "Action failed.");
      setErr(message);
      toast.error(message);
      return false;
    } finally {
      setBusy("");
    }
  };

  const statusLabel: Record<string, string> = {
    inprogress: "Donation request marked as in progress.",
    done: "Donation request marked as done.",
    canceled: "Donation request canceled.",
  };

  const setStatus = (request: DonationRequest, status: string) => {
    void act(
      request.id,
      () =>
        api.patch(
          `/api/donation-requests/${request.id}/status`,
          { status }
        ),
      statusLabel[status] ?? "Status updated."
    );
  };

  if (!items.length) {
    return (
      <div className="px-4 py-8">
        <EmptyState
          title="No donation requests found"
          body="Try a different status filter, or create a new request."
        />
      </div>
    );
  }

  const renderActions = (request: DonationRequest) => {
    const own = request.requesterId === profile.id;

    const canManage =
      !isVolunteer && (own || profile.role === "admin");

    const isBusy = busy === request.id;
    const isOpen = openMenu === request.id;

    const canUpdateStatus =
      (request.status === "pending" &&
        (isVolunteer || profile.role === "admin")) ||
      (request.status === "inprogress" &&
        (canManage || isVolunteer));

    return (
      <div className="flex items-center gap-2">
        {/* Manage dropdown */}
        <button
          type="button"
          aria-label={`Manage request for ${request.recipientName}`}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          disabled={isBusy}
          onClick={(event) => toggleMenu(event, request.id)}
          className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-900 dark:hover:bg-rose-950/30 dark:hover:text-rose-300"
        >
          Manage
          <ChevronDown
            className={`size-3.5 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Status dropdown */}
        {canUpdateStatus && (
          <select
            aria-label={`Update status for ${request.recipientName}`}
            value=""
            disabled={isBusy}
            onChange={(event) => {
              const nextStatus = event.target.value;
              if (nextStatus) setStatus(request, nextStatus);
            }}
            className="h-9 min-w-[132px] cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 outline-none transition hover:border-rose-300 hover:bg-rose-100 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-950/50 dark:focus:border-rose-700 dark:focus:ring-rose-900/40"
          >
            <option value="" disabled>
              {isBusy ? "Updating…" : "Update status"}
            </option>

            {request.status === "pending" && (
              <option value="inprogress">Start donation</option>
            )}

            {request.status === "inprogress" && (
              <>
                <option value="done">Mark as done</option>
                {canManage && (
                  <option value="canceled">Cancel request</option>
                )}
              </>
            )}
          </select>
        )}
      </div>
    );
  };

  return (
    <div className="min-w-0">
      {err && (
        <div
          role="alert"
          className="mx-4 mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 sm:mx-5"
        >
          {err}
        </div>
      )}

      <div className="w-full overflow-x-auto">
        {/* min-w keeps horizontal scrolling on smaller screens; at lg+ the
            1024px total fits the content box (viewport − 270px sidebar −
            shell padding) so desktop no longer scrolls horizontally. */}
        <table className="w-full min-w-[1024px] table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[118px]" />
            <col className="w-[180px]" />
            <col className="w-[140px]" />
            <col className="w-[88px]" />
            <col className="w-[108px]" />
            <col className="w-[140px]" />
            <col className="w-[250px]" />
          </colgroup>

          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              <th className="px-4 py-3.5">Recipient</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5">Date &amp; Time</th>
              <th className="px-4 py-3.5">Blood</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Donor</th>
              <th className="px-4 py-3.5">Manage</th>
            </tr>
          </thead>

          <tbody>
            {items.map((request) => (
              <tr
                key={request.id}
                className="border-b border-slate-100 align-middle transition-colors last:border-b-0 hover:bg-rose-50/30 dark:border-slate-700 dark:hover:bg-slate-800/40"
              >
                <td className="px-4 py-4">
                  <p className="truncate font-semibold text-[#172033] dark:text-white">
                    {request.recipientName}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <div className="flex items-start gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <span className="min-w-0 break-words">
                      {request.recipientUpazila},{" "}
                      {request.recipientDistrict}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-4">
                  <div className="space-y-1.5 text-xs tabular-nums">
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                      <Calendar className="size-3.5 shrink-0 text-slate-400" />
                      <span>{request.donationDate}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <Clock className="size-3.5 shrink-0" />
                      <span>{request.donationTime}</span>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4">
                  <BloodBadge group={request.bloodGroup} />
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={request.status} />
                </td>

                <td className="px-4 py-4">
                  {request.status === "inprogress" && request.donor ? (
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#172033] dark:text-white">
                        {request.donor.name}
                      </p>
                      <p className="mt-1 break-all text-[10px] leading-4 text-slate-500 dark:text-slate-400">
                        {request.donor.email}
                      </p>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-300 dark:text-slate-600">
                      —
                    </span>
                  )}
                </td>

                <td className="px-4 py-4">
                  {renderActions(request)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Portal dropdown: table overflow will no longer clip the menu */}
      {openMenu && menuPosition && typeof document !== "undefined" &&
        (() => {
          const request = items.find((item) => item.id === openMenu);
          if (!request) return null;

          const own = request.requesterId === profile.id;
          const canManage =
            !isVolunteer && (own || profile.role === "admin");

          return createPortal(
            <>
              <button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 z-[9998] cursor-default"
                onClick={closeMenu}
              />

              <div
                role="menu"
                style={{
                  position: "fixed",
                  top: menuPosition.top,
                  left: menuPosition.left,
                }}
                className="z-[9999] w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/15 dark:border-slate-700 dark:bg-slate-900"
              >
                <Link
                  href={`/donation-requests/${request.id}`}
                  role="menuitem"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-rose-50 hover:text-rose-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-rose-300"
                >
                  <Eye className="size-4 text-slate-500" />
                  View details
                </Link>

                {canManage && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      closeMenu();
                      router.push(
                        `/dashboard/my-donation-requests/${request.id}/edit`
                      );
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-rose-50 hover:text-rose-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-rose-300"
                  >
                    <Pencil className="size-4 text-slate-500" />
                    Edit request
                  </button>
                )}

                {canManage && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      closeMenu();
                      setToDelete(request);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="size-4" />
                    Delete request
                  </button>
                )}
              </div>
            </>,
            document.body
          );
        })()}

      <Modal
        open={!!toDelete}
        title="Delete donation request?"
        onClose={() => {
          if (!busy) setToDelete(null);
        }}
      >
        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
          Delete the request for{" "}
          <strong className="text-[#172033] dark:text-white">
            {toDelete?.recipientName}
          </strong>
          ? This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setToDelete(null)}
            disabled={!!busy}
          >
            Cancel
          </Button>

          <Button
            className="bg-rose-600 text-white hover:bg-rose-700"
            disabled={!!busy}
            onClick={async () => {
              if (!toDelete) return;

              const request = toDelete;
              const success = await act(
                request.id,
                () =>
                  api.del(
                    `/api/donation-requests/${request.id}`
                  ),
                "Donation request deleted."
              );

              if (success) setToDelete(null);
            }}
          >
            {busy === toDelete?.id ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </Modal>

      <span className="sr-only">{mode}</span>
    </div>
  );
}

export function Pagination({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (page: number) => void;
}) {
  if (pages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-3"
    >
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="rounded-lg"
      >
        Previous
      </Button>

      <span className="whitespace-nowrap text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
        Page{" "}
        <span className="font-bold text-[#172033] dark:text-white">
          {page}
        </span>{" "}
        of{" "}
        <span className="font-bold text-[#172033] dark:text-white">
          {pages}
        </span>
      </span>

      <Button
        variant="outline"
        size="sm"
        disabled={page >= pages}
        onClick={() => onPage(Math.min(pages, page + 1))}
        className="rounded-lg"
      >
        Next
      </Button>
    </nav>
  );
}

export const STATUS_FILTERS = [
  "",
  "pending",
  "inprogress",
  "done",
  "canceled",
] as const;
