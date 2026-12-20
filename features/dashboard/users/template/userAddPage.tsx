"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { ChevronLeft, Loader2, Save, Upload } from "lucide-react";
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
  const [previewUrl, setPreviewUrl] = React.useState<string | undefined>(undefined);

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

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Link href="/users">
            <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1">
              <ChevronLeft className="size-4 rtl:rotate-180" />
              {t("cancelAndBack")}
            </Button>
          </Link>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-2xl w-full">
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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

              <UniSelect
                control={form.control}
                name="role"
                label={t("role")}
                options={roleOptions}
                required
              />

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                  {t("profileImage")}
                </label>
                <div className="flex items-center gap-3">
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Profile preview"
                      className="size-12 rounded-full object-cover border border-zinc-200 shrink-0"
                    />
                  )}
                  <label className="flex-1 flex items-center justify-center gap-2 h-11 px-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 hover:bg-zinc-100/70 text-xs font-medium text-zinc-600 cursor-pointer">
                    <Upload className="size-4 text-zinc-400" />
                    <span>{profileImgFile ? profileImgFile.name : t("uploadPhoto")}</span>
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
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/users")}
                  className="rounded-xl text-xs"
                >
                  {tCommon("cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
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
              </div>
            </form>
          </Form>
        </div>
      </main>
    </div>
  );
}
