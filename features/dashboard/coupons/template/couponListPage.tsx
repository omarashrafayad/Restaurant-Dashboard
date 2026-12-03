"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { Plus, Ticket, Trash2, Pencil, X } from "lucide-react";
import {
  useCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useDeleteCoupon,
} from "../hooks/useCoupons";
import { ApiCoupon } from "../api/couponApi";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";

export default function CouponListPage() {
  const [showModal, setShowModal] = React.useState(false);
  const [editingCoupon, setEditingCoupon] = React.useState<ApiCoupon | null>(null);
  const [name, setName] = React.useState("");
  const [descriptionEn, setDescriptionEn] = React.useState("");
  const [descriptionAr, setDescriptionAr] = React.useState("");
  const [discount, setDiscount] = React.useState(15);
  const [expire, setExpire] = React.useState("2026-12-31T23:59:59.000Z");

  const { data: response, isLoading } = useCoupons();
  const coupons = response?.items || [];
  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();
  const deleteMutation = useDeleteCoupon();

  const handleOpenAdd = () => {
    setEditingCoupon(null);
    setName("");
    setDescriptionEn("");
    setDescriptionAr("");
    setDiscount(15);
    setExpire("2026-12-31T23:59:59.000Z");
    setShowModal(true);
  };

  const handleOpenEdit = (c: ApiCoupon) => {
    setEditingCoupon(c);
    setName(c.name || "");
    setDescriptionEn(c.descriptionEn || "");
    setDescriptionAr(c.descriptionAr || "");
    setDiscount(c.discount || 15);
    setExpire(c.expire || "2026-12-31T23:59:59.000Z");
    setShowModal(true);
  };

  const handleSave = () => {
    if (!name.trim() || !expire) return;
    const payload = {
      name: name.toUpperCase().trim(),
      ...(descriptionEn.trim() ? { descriptionEn: descriptionEn.trim() } : {}),
      ...(descriptionAr.trim() ? { descriptionAr: descriptionAr.trim() } : {}),
      discount: Number(discount),
      expire,
    };

    if (editingCoupon) {
      updateMutation.mutate(
        { id: editingCoupon._id, data: payload },
        { onSuccess: () => setShowModal(false) }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          setName("");
          setDescriptionEn("");
          setDescriptionAr("");
          setShowModal(false);
        },
      });
    }
  };

  const columns: UniTableColumn<ApiCoupon>[] = [
    {
      id: "code",
      header: "COUPON CODE",
      cell: (_, c) => (
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-amber-50 text-amber-700 font-extrabold text-xs flex items-center justify-center shrink-0">
            %
          </div>
          <div>
            <span className="font-bold text-sm text-zinc-900 tracking-wide block">
              {c.name}
            </span>
            {(c.descriptionEn || c.descriptionAr) && (
              <span className="text-xs text-zinc-400">
                {c.descriptionEn || c.descriptionAr}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      id: "discount",
      header: "DISCOUNT VALUE",
      cell: (_, c) => (
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          {c.discount}% OFF
        </span>
      ),
    },
    {
      id: "expire",
      header: "EXPIRES AT",
      cell: (_, c) => (
        <span className="text-xs text-zinc-500">
          {c.expire ? new Date(c.expire).toLocaleDateString() : "No expiry"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      className: "w-24 text-right",
      cell: (_, c) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleOpenEdit(c)}
            className="size-8 text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (confirm(`Delete coupon "${c.name}"?`)) {
                deleteMutation.mutate(c._id);
              }
            }}
            className="size-8 text-red-500 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Promotional Coupons"
        description="Create discount vouchers for checkout (e.g. TAKE10, WELCOME20, WEEKEND)."
        actions={
          <Button
            onClick={handleOpenAdd}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl h-10 px-4 text-xs font-semibold gap-2 cursor-pointer shadow-2xs"
          >
            <Plus className="size-4 stroke-[2.5]" />
            New Coupon
          </Button>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full">
        {isLoading ? (
          <LoadingSpinner title="Loading coupons..." />
        ) : (
          <UniTable
            data={coupons}
            columns={columns}
            enablePagination={false}
            itemLabel="coupons"
            emptyMessage={
              <EmptyState
                icon={Ticket}
                title="No coupons yet"
                description="Create checkout coupon codes to increase customer sales."
              />
            }
            className="rounded-2xl border-zinc-200/80 shadow-2xs"
          />
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
                <h3 className="font-bold text-base text-zinc-900">
                  {editingCoupon ? `Edit Coupon: ${editingCoupon.name}` : "Create Coupon Voucher"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Coupon Code *
                  </label>
                  <Input
                    placeholder="e.g., TAKE20, BURGER50"
                    value={name}
                    onChange={(e) => setName(e.target.value.toUpperCase())}
                    className="h-10 rounded-xl uppercase font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Description (English)
                  </label>
                  <Input
                    placeholder="e.g., 20% off your entire order"
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Description (Arabic)
                  </label>
                  <Input
                    placeholder="مثال: خصم 20% على طلبك بالكامل"
                    value={descriptionAr}
                    onChange={(e) => setDescriptionAr(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Discount Percentage (1-100%) *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Expiration Date *
                  </label>
                  <Input
                    type="date"
                    value={expire ? expire.split("T")[0] : ""}
                    onChange={(e) => {
                      if (e.target.value) {
                        setExpire(new Date(`${e.target.value}T23:59:59.000Z`).toISOString());
                      }
                    }}
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isPending || !name.trim()}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
                >
                  {isPending
                    ? "Saving..."
                    : editingCoupon
                    ? "Save Changes"
                    : "Create Coupon"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
