"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Phone,
  Search,
  Star,
  Plus,
  Car,
  Sparkles,
  Check,
  RotateCcw,
  ArrowRight,
  Building2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/ui/page-header";
import { AvatarChip } from "@/components/ui/avatar-chip";
import { ServiceChip } from "@/components/jobs/service-chip";
import { customers, services, companies } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useNewWashForm, serviceCategories } from "@/features/jobs/use-new-wash-form";

const easing = [0.16, 1, 0.3, 1] as const;
const stepMotion = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.35, ease: easing },
};

export default function NewWashPage() {
  const form = useNewWashForm();

  return (
    <div>
      <PageHeader
        title="New Wash"
        description="Phone number first — everything else appears as you go. Aim for under 30 seconds."
      />

      <>
        {form.justStarted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.3, ease: easing }}
            className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-border bg-card p-10 text-center card-shadow-lg"
          >
            <motion.span
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.05 }}
              className="flex size-16 items-center justify-center rounded-full bg-success/15 text-success"
            >
              <Check className="size-8" strokeWidth={2.5} />
            </motion.span>
            <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
              Job {form.justStarted.code} started!
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {form.justStarted.customerName}&rsquo;s vehicle just joined the queue at{" "}
              <span className="font-medium text-foreground">Waiting</span>. It&rsquo;ll show up
              live on the Active Jobs board.
            </p>
            <div className="mt-7 flex w-full gap-2.5">
              <Button variant="outline" className="flex-1 gap-1.5" onClick={form.resetForm}>
                <RotateCcw className="size-4" />
                Start another
              </Button>
              <Button className="flex-1 gap-1.5" nativeButton={false} render={<Link href="/jobs" />}>
                View Active Jobs
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`form-${form.resetKey}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]"
          >
            <div className="flex flex-col gap-5">
              {/* Step 1: Phone */}
              <div className="rounded-2xl border border-border bg-card p-5 card-shadow">
                <Label htmlFor="wash-phone" className="mb-2 flex items-center gap-1.5 text-sm">
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">1</span>
                  Customer phone number
                </Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="wash-phone"
                    autoFocus
                    value={form.phone}
                    onChange={(e) => form.setPhone(e.target.value)}
                    placeholder="+91 90000 00000"
                    className="h-12 pl-9 text-base"
                  />
                  {form.matchedCustomer && (
                    <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-success" />
                  )}
                </div>

                {!form.phone && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="text-xs text-muted-foreground">Try:</span>
                    {customers.slice(0, 3).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => form.quickFillCustomer(c)}
                        className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                      >
                        {c.name}
                      </button>
                    ))}
                    <button
                      onClick={form.quickFillNewNumber}
                      className="rounded-full border border-dashed border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    >
                      New number
                    </button>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {form.matchedCustomer && (
                    <motion.div key="matched" {...stepMotion} className="mt-4">
                      <div className="flex items-center gap-3 rounded-xl bg-success/[0.07] p-3">
                        <AvatarChip name={form.matchedCustomer.name} color={form.matchedCustomer.avatarColor} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {form.matchedCustomer.name}
                            </p>
                            {form.matchedCustomer.isVip && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-warning/20 px-1.5 py-0.5 text-[10px] font-bold text-warning-foreground">
                                <Star className="size-2.5 fill-current" /> VIP
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-muted-foreground">
                            {form.matchedCustomer.totalVisits} visits · {form.matchedCustomer.place}
                          </p>
                        </div>
                        {form.matchedCustomer.isVip && (
                          <span className="shrink-0 text-xs font-semibold text-success">
                            {form.matchedCustomer.discountPct}% off applies
                          </span>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {form.isNewCustomerFlow && (
                    <motion.div key="new" {...stepMotion} className="mt-4 flex flex-col gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Plus className="size-3.5" /> No match — quick new customer profile
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                          autoFocus
                          placeholder="Full name *"
                          value={form.newCustomerName}
                          onChange={(e) => form.setNewCustomerName(e.target.value)}
                        />
                        <Input
                          placeholder="Place (optional)"
                          value={form.newCustomerPlace}
                          onChange={(e) => form.setNewCustomerPlace(e.target.value)}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Step 2: Vehicle */}
              <AnimatePresence>
                {form.customerResolved && (
                  <motion.div {...stepMotion} className="rounded-2xl border border-border bg-card p-5 card-shadow">
                    <Label className="mb-3 flex items-center gap-1.5 text-sm">
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">2</span>
                      Vehicle
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {form.customerVehicles.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => form.selectVehicle(v.id)}
                          className={cn(
                            "flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-all",
                            form.selectedVehicleId === v.id
                              ? "border-primary bg-primary/[0.06] ring-1 ring-primary"
                              : "border-border hover:border-primary/40"
                          )}
                        >
                          <Car className="size-4 text-muted-foreground" />
                          <span className="font-medium">{v.regNumber}</span>
                          <span className="text-xs text-muted-foreground">{v.brand} {v.model}</span>
                        </button>
                      ))}
                      <button
                        onClick={form.startAddingVehicle}
                        className={cn(
                          "flex items-center gap-1.5 rounded-xl border border-dashed px-3 py-2 text-sm transition-all",
                          form.addingVehicle
                            ? "border-primary bg-primary/[0.06] text-primary"
                            : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        )}
                      >
                        <Plus className="size-4" /> Add vehicle
                      </button>
                    </div>

                    <AnimatePresence>
                      {form.addingVehicle && (
                        <motion.div {...stepMotion} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <Input
                            autoFocus
                            placeholder="Registration number *"
                            value={form.newVehicleReg}
                            onChange={(e) => form.setNewVehicleReg(e.target.value.toUpperCase())}
                          />
                          <Input
                            placeholder="Brand & model (optional)"
                            value={form.newVehicleModel}
                            onChange={(e) => form.setNewVehicleModel(e.target.value)}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step 3: Services */}
              <AnimatePresence>
                {form.customerResolved && form.vehicleResolved && (
                  <motion.div {...stepMotion} className="rounded-2xl border border-border bg-card p-5 card-shadow">
                    <Label className="mb-3 flex items-center gap-1.5 text-sm">
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">3</span>
                      Services
                    </Label>
                    <div className="flex flex-col gap-4">
                      {serviceCategories.map((cat) => {
                        const items = services.filter((s) => s.category === cat && s.active);
                        if (!items.length) return null;
                        return (
                          <div key={cat}>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground/70">
                              {cat}
                            </p>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                              {items.map((s) => (
                                <ServiceChip
                                  key={s.id}
                                  service={s}
                                  selected={form.selectedServiceIds.includes(s.id)}
                                  onToggle={() => form.toggleService(s.id)}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/60 p-3">
                      <div className="flex items-center gap-2">
                        <Building2 className="size-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">Bill to a company account</span>
                      </div>
                      <Switch checked={form.billToCompany} onCheckedChange={form.setBillToCompany} />
                    </div>
                    <AnimatePresence>
                      {form.billToCompany && (
                        <motion.div {...stepMotion} className="mt-2 flex flex-wrap gap-1.5">
                          {companies.filter((c) => c.active).map((c) => (
                            <button
                              key={c.id}
                              onClick={() => form.setCompanyId(c.id)}
                              className={cn(
                                "rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                                form.companyId === c.id
                                  ? "border-primary bg-primary/[0.06] text-primary"
                                  : "border-border text-muted-foreground hover:border-primary/40"
                              )}
                            >
                              {c.name}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Summary rail */}
            <div className="lg:sticky lg:top-20 lg:h-fit">
              <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 card-shadow-lg">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" />
                  <h3 className="text-sm font-semibold text-foreground">Job summary</h3>
                </div>

                {form.selectedServices.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                    Select services to see the live total
                  </p>
                ) : (
                  <ul className="flex flex-col gap-1.5">
                    {form.selectedServices.map((s) => (
                      <li key={s.id} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{s.name}</span>
                        <span className="font-medium tabular-nums text-foreground">₹{s.price}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {form.selectedServices.length > 0 && (
                  <>
                    <div className="h-px bg-border" />
                    <div className="flex flex-col gap-1.5 text-sm">
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>Subtotal</span>
                        <span className="tabular-nums">{formatCurrency(form.subtotal)}</span>
                      </div>
                      {form.discountAmount > 0 && (
                        <div className="flex items-center justify-between text-success">
                          <span>VIP discount ({form.discountPct}%)</span>
                          <span className="tabular-nums">-{formatCurrency(form.discountAmount)}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>Est. duration</span>
                        <span className="tabular-nums">{form.estimatedMinutes} min</span>
                      </div>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-foreground">Total</span>
                      <span className="text-2xl font-bold tabular-nums text-foreground">
                        {formatCurrency(form.total)}
                      </span>
                    </div>
                  </>
                )}

                <Button
                  size="lg"
                  className="mt-1 w-full gap-1.5 rounded-full"
                  disabled={!form.customerResolved || !form.vehicleResolved || form.selectedServices.length === 0}
                  onClick={form.startJob}
                >
                  <Sparkles className="size-4" />
                  Start Job
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </>
    </div>
  );
}
