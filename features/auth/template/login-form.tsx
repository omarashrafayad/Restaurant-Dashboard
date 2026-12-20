"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { LoginFormData, loginSchema } from "@/features/auth/schemas/auth.schema";
import { useRouter } from "next/navigation";
import { Loader2, UtensilsCrossed, ShieldCheck } from "lucide-react";
import { loginAction } from "@/features/auth/api/auth";
import { toast } from "sonner";
import { Form } from "@/components/ui/form";
import { UniInput } from "@/components/shared/UniInput";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";

export default function LoginForm() {
  const router = useRouter();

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
          role === "delivery"
            ? "Welcome back! Loading your assigned deliveries..."
            : "Welcome back to Take Five Dashboard!"
        );
        router.push(role === "delivery" ? "/delivery" : "/overview");
        router.refresh();
      } else {
        toast.error(res?.error || "Login failed. Please verify credentials.");
      }
    } catch (error) {
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-4">
      <div className="w-full max-w-[1000px] bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2 min-h-[580px] border border-zinc-200/80">
        {/* Left Side: Brand Splash */}
        <div className="hidden md:flex flex-col items-center justify-center bg-gradient-to-br from-[#FFB543] via-[#F59E0B] to-[#D97706] text-white p-12 relative overflow-hidden">
          <div className="absolute top-10 left-10 w-24 h-24 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-10 right-10 w-36 h-36 bg-black/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] border border-white/15 rounded-full pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] border border-white/20 rounded-full pointer-events-none" />

          <div className="relative z-10 text-center flex flex-col items-center gap-6 max-w-sm">
            <div className="size-24 rounded-2xl bg-white p-3 shadow-lg flex items-center justify-center">
              <img
                src="/take-five-logo.jpg"
                alt="Take Five"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-zinc-950">
                Take Five Admin
              </h2>
              <p className="text-zinc-800 text-sm font-medium">
                Live Kitchen Operations, Delivery Management & Realtime Restaurant Analytics
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold bg-white/30 backdrop-blur-xs px-3.5 py-1.5 rounded-full text-zinc-950">
              <ShieldCheck className="size-4" />
              <span>Staff, Management &amp; Delivery Portal</span>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="p-8 md:p-12 flex flex-col justify-center bg-white">
          <div className="w-full max-w-md mx-auto space-y-7">
            <div className="text-center md:text-left space-y-2">
              <div className="flex md:hidden justify-center mb-3">
                <img
                  src="/take-five-logo.jpg"
                  alt="Take Five"
                  className="w-16 h-16 object-contain rounded-xl"
                />
              </div>
              <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">
                Welcome back!
              </h1>
              <p className="text-xs text-zinc-500">
                Enter your Take Five admin, manager, or delivery driver credentials to continue.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <UniInput
                  control={control}
                  name="email"
                  label="Email Address"
                  placeholder="admin@takefive.com"
                  type="email"
                  required
                />

                <UniInput
                  control={control}
                  name="password"
                  label="Password"
                  placeholder="••••••••"
                  type="password"
                  required
                />

                <Button
                  type="submit"
                  className="w-full h-11 bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold text-sm rounded-xl shadow-md transition-all cursor-pointer"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In to Dashboard"
                  )}
                </Button>

                <div className="text-center text-[11px] text-zinc-400 pt-2 border-t border-zinc-100">
                  Take Five Restaurant Management System &bull; Secure Session
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
