import { useState } from "react";
import { Check, FileText, PenTool, ImageIcon, Star, Video, FolderSync } from "lucide-react";
import { Layout } from "@/components/Layout";

interface Plan {
  id: string;
  name: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  monthlyPrice: number;
  yearlyPrice: number;
  yearlyTotal: number;
  cta: string;
  ctaClass: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
}

const plans: Plan[] = [
  {
    id: "pdf",
    name: "PDF Unlimited",
    subtitle: "Unlimited access to 45+ PDF tools",
    icon: FileText,
    iconBg: "bg-red-100 text-red-500",
    monthlyPrice: 9,
    yearlyPrice: 6,
    yearlyTotal: 72,
    cta: "Start Pdf Unlimited",
    ctaClass: "bg-blue-600 hover:bg-blue-700 text-white",
    features: [
      "Unlimited PDF tools usage",
      "Edit, convert, and merge PDFs",
      "No daily limits",
      "No ads",
      "Faster processing",
    ],
  },
  {
    id: "write",
    name: "Write Unlimited",
    subtitle: "Unlimited access to 50+ AI tools",
    icon: PenTool,
    iconBg: "bg-purple-100 text-purple-500",
    monthlyPrice: 9,
    yearlyPrice: 6,
    yearlyTotal: 72,
    cta: "Start Write Unlimited",
    ctaClass: "bg-blue-600 hover:bg-blue-700 text-white",
    features: [
      "Unlimited AI tools usage",
      "No daily limits",
      "No ads",
      "Faster processing",
      "Priority support",
    ],
  },
  {
    id: "image",
    name: "Image Unlimited",
    subtitle: "Unlimited access to 30+ image tools",
    icon: ImageIcon,
    iconBg: "bg-blue-100 text-blue-500",
    monthlyPrice: 9,
    yearlyPrice: 6,
    yearlyTotal: 72,
    cta: "Start Image Unlimited",
    ctaClass: "bg-blue-600 hover:bg-blue-700 text-white",
    features: [
      "Unlimited image editing tools",
      "Convert, resize, optimize",
      "No daily limits",
      "No ads",
      "Faster processing",
    ],
  },
  {
    id: "unlimited",
    name: "TinyWow Unlimited",
    subtitle: "Unlimited access to all tools",
    icon: Star,
    iconBg: "bg-white/20 text-white",
    monthlyPrice: 20,
    yearlyPrice: 15,
    yearlyTotal: 180,
    cta: "Get Started",
    ctaClass: "bg-white hover:bg-gray-100 text-blue-600",
    features: [
      "All Write, PDF, Image, Video & File tools",
      "250+ premium tools",
      "No ads & no captcha",
      "Priority processing",
      "Early access to new features",
    ],
    highlighted: true,
    badge: "BEST VALUE",
  },
  {
    id: "video",
    name: "Video Unlimited",
    subtitle: "Unlimited access to 40+ video tools",
    icon: Video,
    iconBg: "bg-green-100 text-green-500",
    monthlyPrice: 9,
    yearlyPrice: 6,
    yearlyTotal: 72,
    cta: "Start Video Unlimited",
    ctaClass: "bg-blue-600 hover:bg-blue-700 text-white",
    features: [
      "Unlimited video tools usage",
      "Convert and edit videos",
      "No daily limits",
      "No ads",
      "Faster processing",
    ],
  },
  {
    id: "files",
    name: "Files Unlimited",
    subtitle: "Unlimited access to 15+ file tools",
    icon: FolderSync,
    iconBg: "bg-orange-100 text-orange-500",
    monthlyPrice: 9,
    yearlyPrice: 6,
    yearlyTotal: 72,
    cta: "Start Converter Unlimited",
    ctaClass: "bg-blue-600 hover:bg-blue-700 text-white",
    features: [
      "Unlimited file tools usage",
      "Convert and manage files",
      "No daily limits",
      "No ads",
      "Faster processing",
    ],
  },
];

export default function Pricing() {
  const [yearly, setYearly] = useState(true);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-16">
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Simple, Transparent Pricing
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
            All basic tools are free. Upgrade for unlimited access —{" "}
            <span className="font-medium text-foreground">premium plans offer even more.</span>
          </p>

          {/* Monthly / Yearly toggle */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <span className={`text-sm font-medium ${!yearly ? "text-foreground" : "text-muted-foreground"}`}>
              Monthly
            </span>
            <button
              onClick={() => setYearly(!yearly)}
              className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-300 focus:outline-none ${yearly ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
                }`}
              aria-label="Toggle billing period"
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-300 ${yearly ? "translate-x-8" : "translate-x-1"
                  }`}
              />
            </button>
            <span className={`text-sm font-medium ${yearly ? "text-foreground" : "text-muted-foreground"}`}>
              Yearly
            </span>
            <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-xs font-bold text-white">
              30% OFF
            </span>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => {
            const price = yearly ? plan.yearlyPrice : plan.monthlyPrice;
            const Icon = plan.icon;

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl border p-6 transition-all duration-200 ${plan.highlighted
                    ? "border-blue-500 bg-blue-600 text-white shadow-2xl"
                    : "border-border bg-card hover:border-blue-300 hover:shadow-md"
                  }`}
              >
                {/* Badge */}
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-orange-500 px-4 py-1 text-xs font-bold text-white shadow">
                      {plan.badge}
                    </span>
                  </div>
                )}

                {/* Icon + Name */}
                <div className="flex items-center gap-3 mb-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${plan.iconBg}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className={`text-lg font-bold leading-tight ${plan.highlighted ? "text-white" : "text-foreground"}`}>
                      {plan.name}
                    </h2>
                  </div>
                </div>

                {/* Subtitle */}
                <p className={`text-sm mb-4 ${plan.highlighted ? "text-blue-100" : "text-muted-foreground"}`}>
                  {plan.subtitle}
                </p>

                {/* Price */}
                <div className="mb-1">
                  <span className={`text-4xl font-extrabold ${plan.highlighted ? "text-white" : "text-foreground"}`}>
                    ${price}.00
                  </span>
                  <span className={`text-sm ml-1 ${plan.highlighted ? "text-blue-100" : "text-muted-foreground"}`}>
                    /month
                  </span>
                </div>
                {yearly && (
                  <p className={`text-xs mb-5 ${plan.highlighted ? "text-blue-100" : "text-muted-foreground"}`}>
                    Billed annually (${plan.yearlyTotal})
                  </p>
                )}
                {!yearly && <div className="mb-5" />}

                {/* CTA Button */}
                <button
                  className={`w-full rounded-lg py-2.5 text-sm font-semibold transition-colors duration-200 ${plan.ctaClass}`}
                >
                  {plan.cta}
                </button>

                {/* Features */}
                <div className="mt-5">
                  <p className={`text-xs font-bold mb-3 ${plan.highlighted ? "text-white" : "text-foreground"}`}>
                    Included features:
                  </p>
                  <ul className="space-y-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${plan.highlighted ? "text-blue-200" : "text-blue-500"
                            }`}
                        />
                        <span className={plan.highlighted ? "text-blue-50" : "text-foreground"}>
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom note */}
        <div className="mt-14 rounded-xl border border-border bg-card p-8 text-center">
          <h3 className="text-lg font-semibold">All basic tools are free, forever</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            No credit card needed. Upgrade only when you need unlimited access or priority processing.
          </p>
        </div>
      </div>
    </Layout>
  );
}
