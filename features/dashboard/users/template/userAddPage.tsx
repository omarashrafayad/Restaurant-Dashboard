"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import {
  ChevronLeft,
  Loader2,
  Save,
  Upload,
  UserPlus,
  Shield,
  Camera,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { UniInput } from "@/components/shared/UniInput";
import { UniSelect } from "@/components/shared/UniSelect";
import { createUserSchema, CreateUserFormData } from "../schema/user.schema";
import { useCreateUser } from "../hooks/useUsers";

export default function UserAddPage() {
  const router = useRouter();
  const t = useTranslations("users.addPage");
  const tCommon = useTranslations("common");
  const createMutation = useCreateUser();
  const [profileImgFile, setProfileImgFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | undefined>(
    undefined
  );

  const form = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      role: "manager",
    },
  });

  const watchedName = useWatch({ control: form.control, name: "name" }) || "";
  const watchedEmail = useWatch({ control: form.control, name: "email" }) || "";
  const watchedRole =
    useWatch({ control: form.control, name: "role" }) || "manager";

  React.useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const onSubmit = (data: CreateUserFormData) => {
    const fd = new FormData();
    fd.append("name", data.name.trim());
    fd.append("email", data.email.trim());
    fd.append("password", data.password);
    if (data.phone && data.phone.trim()) {
      fd.append("phone", data.phone.trim());
    }
    fd.append("role", data.role);
    if (profileImgFile) {
      fd.append("profileImg", profileImgFile);
    }

    createMutation.mutate(fd, {
      onSuccess: () => {
        router.push("/users");
      },
    });
  };

  const roleOptions = [
    { label: t("roleAdmin"), value: "admin" },
    { label: t("roleManager"), value: "manager" },
    { label: t("roleDelivery"), value: "delivery" },
    { label: t("roleUser"), value: "user" },
  ];

  const displayInitials = watchedName.trim()
    ? watchedName.trim().slice(0, 2).toUpperCase()
    : "TF";

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Link href="/users">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl text-xs gap-1"
            >
              <ChevronLeft className="size-4 rtl:rotate-180" />
              {t("cancelAndBack")}
            </Button>
          </Link>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 w-full">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="w-full grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start"
          >
            {/* Main Column: Account Credentials & Permissions */}
            <div className="xl:col-span-8 space-y-5 sm:space-y-6">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                  <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <UserPlus className="size-4.5" />
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-stone-900">
                    {t("title")}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <UniInput
                    control={form.control}
                    name="name"
                    label={t("fullName")}
                    placeholder={t("fullNamePlaceholder")}
                    required
                  />

                  <UniInput
                    control={form.control}
                    name="email"
                    label={t("email")}
                    placeholder={t("emailPlaceholder")}
                    type="email"
                    required
                  />

                  <UniInput
                    control={form.control}
                    name="password"
                    label={t("password")}
                    placeholder={t("passwordPlaceholder")}
                    type="password"
                    required
                  />

                  <UniInput
                    control={form.control}
                    name="phone"
                    label={t("phone")}
                    placeholder={t("phonePlaceholder")}
                  />
                </div>
              </div>

              {/* Role & Permissions Card */}
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                  <div className="size-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                    <Shield className="size-4.5" />
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-stone-900">
                    {t("role")}
                  </h2>
                </div>

                <UniSelect
                  control={form.control}
                  name="role"
                  label={t("role")}
                  options={roleOptions}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {roleOptions.map((opt) => {
                    const active = watchedRole === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          form.setValue(
                            "role",
                            opt.value as CreateUserFormData["role"]
                          )
                        }
                        className={`p-3.5 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? "bg-primary/[0.06] border-primary ring-2 ring-primary/15"
                            : "bg-stone-50/60 border-stone-200/80 hover:bg-stone-100/70"
                        }`}
                      >
                        <span
                          className={`text-xs font-bold ${
                            active ? "text-primary" : "text-stone-700"
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span
                          className={`size-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            active ? "border-primary" : "border-stone-300"
                          }`}
                        >
                          {active && (
                            <span className="size-2 rounded-full bg-primary" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Side Column: Profile Photo Preview & Submit */}
            <div className="xl:col-span-4 space-y-5 sm:space-y-6 xl:sticky xl:top-24">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                  <div className="size-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                    <Camera className="size-4.5" />
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-stone-900">
                    {t("profileImage")}
                  </h2>
                </div>

                {/* Live Account Card Preview */}
                <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-stone-50/80 border border-stone-100 space-y-3">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Profile preview"
                      className="size-24 rounded-full object-cover border-4 border-white shadow-md"
                    />
                  ) : (
                    <div className="size-24 rounded-full bg-primary/10 border-4 border-white shadow-md flex items-center justify-center text-2xl font-extrabold text-primary">
                      {displayInitials}
                    </div>
                  )}
                  <div className="min-w-0 w-full">
                    <p className="text-sm font-bold text-stone-900 truncate">
                      {watchedName.trim() || t("fullNamePlaceholder")}
                    </p>
                    <p className="text-xs text-stone-400 truncate mt-0.5">
                      {watchedEmail.trim() || t("emailPlaceholder")}
                    </p>
                    <span className="inline-flex items-center mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
                      {tCommon(`roles.${watchedRole}`)}
                    </span>
                  </div>
                </div>

                <label className="w-full flex items-center justify-center gap-2 h-12 px-4 rounded-xl border-2 border-dashed border-stone-200 bg-stone-50/50 hover:bg-primary/[0.04] hover:border-primary/40 text-xs font-semibold text-stone-600 cursor-pointer transition-all">
                  <Upload className="size-4 text-primary shrink-0" />
                  <span className="truncate">
                    {profileImgFile ? profileImgFile.name : t("uploadPhoto")}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setProfileImgFile(file);
                      setPreviewUrl(URL.createObjectURL(file));
                    }}
                    className="hidden"
                  />
                </label>

                <div className="flex flex-col gap-2.5 pt-3 border-t border-stone-100">
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="w-full h-11 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-semibold gap-2 shadow-sm shadow-primary/20 cursor-pointer"
                  >
                    {createMutation.isPending ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        {t("creating")}
                      </>
                    ) : (
                      <>
                        <Save className="size-4" />
                        {t("createBtn")}
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/users")}
                    className="w-full h-10 rounded-xl text-xs"
                  >
                    {tCommon("cancel")}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </Form>
      </main>
    </div>
  );
}
