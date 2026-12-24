"use client";

import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { LoginFormData, loginSchema } from "@/features/auth/schemas/auth.schema";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, ShieldCheck } from "lucide-react";
import { loginAction } from "@/features/auth/api/auth";
import { toast } from "sonner";
import { Form } from "@/components/ui/form";
import { UniInput } from "@/components/shared/UniInput";
import { zodResolver } from "@hookform/resolvers/zod";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

export default function LoginForm() {
  const router = useRouter();
  const t = useTranslations("auth");

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const {
    handleSubmit,
    control,
    formState: { isSubmitting },
  } = form;

  const onSubmit = async (data: LoginFormData) => {
    try {
      const res = await loginAction(data);
      if (res?.success) {
        const role = res.data?.data?.role?.toLowerCase();
        toast.success(
          role === "delivery" ? t("welcomeDelivery") : t("welcomeAdmin")
        );
        router.push(role === "delivery" ? "/delivery" : "/overview");
        router.refresh();
      } else {
        toast.error(res?.error || t("loginFailed"));
      }
    } catch {
      toast.error(t("unexpectedError"));
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle ambient background accents */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 -start-24 size-96 rounded-full bg-primary/[0.06] blur-3xl" />
        <div className="absolute -bottom-24 -end-24 size-96 rounded-full bg-brand-gold/[0.08] blur-3xl" />
      </div>

      <div className="absolute top-4 end-4 z-10">
        <LanguageSwitcher />
      </div>

      <div className="relative z-10 w-full max-w-[980px] bg-white rounded-3xl shadow-2xl shadow-stone-950/8 overflow-hidden grid md:grid-cols-2 min-h-[560px] border border-stone-200/80">
        {/* Brand Splash — Take Five Signature Crimson Burgundy + Gold */}
        <div className="hidden md:flex flex-col items-center justify-center bg-gradient-to-br from-[#7A1116] via-[#9B1B20] to-[#5C0C10] text-white p-12 relative overflow-hidden">
          <div className="absolute top-8 start-8 size-36 bg-brand-gold/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-8 end-8 size-44 bg-black/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[430px] border border-white/10 rounded-full pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[320px] border border-brand-gold/20 rounded-full pointer-events-none" />

          <div className="relative z-10 text-center flex flex-col items-center gap-6 max-w-sm">
            <div className="size-28 rounded-3xl bg-white p-3.5 shadow-2xl shadow-black/30 ring-4 ring-brand-gold/30 flex items-center justify-center">
              <img
                src="/take-five-logo.jpg"
                alt="Take Five"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <div className="space-y-2.5">
              <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
                {t("splashTitle")}
              </h2>
              <p className="text-rose-100/85 text-sm font-medium leading-relaxed">
                {t("splashDescription")}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold bg-white/12 border border-white/20 backdrop-blur-xs px-4 py-2 rounded-full text-amber-200">
              <ShieldCheck className="size-4 text-brand-gold" />
              <span>{t("splashBadge")}</span>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="p-6 sm:p-10 md:p-12 flex flex-col justify-center bg-white">
          <div className="w-full max-w-md mx-auto space-y-7">
            <div className="text-center md:text-start space-y-2">
              <div className="flex md:hidden justify-center mb-4">
                <div className="size-20 rounded-2xl bg-white border border-stone-200 p-2 shadow-sm flex items-center justify-center">
                  <img
                    src="/take-five-logo.jpg"
                    alt="Take Five"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
              </div>
              <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
                {t("welcomeBack")}
              </h1>
              <p className="text-xs sm:text-sm text-stone-500">
                {t("loginSubtitle")}
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <UniInput
                  control={control}
                  name="email"
                  label={t("emailLabel")}
                  placeholder={t("emailPlaceholder")}
                  type="email"
                  required
                />

                <UniInput
                  control={control}
                  name="password"
                  label={t("passwordLabel")}
                  placeholder="••••••••"
                  type="password"
                  required
                />

                <Button
                  type="submit"
                  className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-semibold text-sm rounded-xl shadow-md shadow-primary/20 transition-all cursor-pointer"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="me-2 h-4 w-4 animate-spin" />
                      {t("signingIn")}
                    </>
                  ) : (
                    t("signIn")
                  )}
                </Button>

                <div className="text-center text-[11px] text-stone-400 pt-3 border-t border-stone-100">
                  {t("footer")}
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
