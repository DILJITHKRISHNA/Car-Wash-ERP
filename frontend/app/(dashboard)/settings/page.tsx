"use client";

import { useState } from "react";
import {
  Building2,
  Sparkles,
  Users,
  MessageCircle,
  Percent,
  DatabaseBackup,
  Save,
  CheckCircle2,
  Pencil,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SectionCard } from "@/components/ui/section-card";
import { AvatarChip } from "@/components/ui/avatar-chip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSettings } from "@/features/settings/use-settings";
import type { AppUser } from "@/lib/types";

const ROLES: AppUser["role"][] = ["OWNER", "ADMIN", "MANAGER", "RECEPTION", "STAFF", "ACCOUNTANT"];

export default function SettingsPage() {
  const {
    branchDraft,
    setBranchDraft,
    branchDirty,
    saveBranch,
    services,
    toggleService,
    updateServicePrice,
    users,
    updateUserRole,
    templates,
    updateTemplate,
    taxPct,
    setTaxPct,
    vipDiscountPct,
    setVipDiscountPct,
    saveBillingDefaults,
    lastBackup,
    runBackupNow,
  } = useSettings();

  return (
    <div>
      <PageHeader title="Settings" description="Branch details, catalog, team access, and defaults" />

      <Tabs defaultValue="branch">
        <TabsList className="mb-5 flex-wrap">
          <TabsTrigger value="branch" className="gap-1.5">
            <Building2 className="size-3.5" /> Branch
          </TabsTrigger>
          <TabsTrigger value="services" className="gap-1.5">
            <Sparkles className="size-3.5" /> Services
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-1.5">
            <Users className="size-3.5" /> Users & Roles
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-1.5">
            <MessageCircle className="size-3.5" /> WhatsApp Templates
          </TabsTrigger>
          <TabsTrigger value="billing" className="gap-1.5">
            <Percent className="size-3.5" /> Billing Defaults
          </TabsTrigger>
          <TabsTrigger value="backups" className="gap-1.5">
            <DatabaseBackup className="size-3.5" /> Backups
          </TabsTrigger>
        </TabsList>

        <TabsContent value="branch">
          <SectionCard title="Branch details" className="max-w-lg">
            <div className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="b-name">Branch name</Label>
                <Input
                  id="b-name"
                  value={branchDraft.name}
                  onChange={(e) => setBranchDraft({ ...branchDraft, name: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="b-address">Address</Label>
                <Input
                  id="b-address"
                  value={branchDraft.address}
                  onChange={(e) => setBranchDraft({ ...branchDraft, address: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="b-phone">Phone</Label>
                <Input
                  id="b-phone"
                  value={branchDraft.phone}
                  onChange={(e) => setBranchDraft({ ...branchDraft, phone: e.target.value })}
                />
              </div>
              <Button className="mt-1 w-fit gap-1.5" disabled={!branchDirty} onClick={saveBranch}>
                <Save className="size-4" />
                Save changes
              </Button>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="services">
          <SectionCard title="Service catalog" description="Toggle availability or adjust pricing" noPadding>
            <div className="flex flex-col divide-y divide-border">
              {services.map((s) => (
                <ServiceRow key={s.id} service={s} onToggle={toggleService} onPrice={updateServicePrice} />
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="users">
          <SectionCard title="Users & roles" description="Role-based access — enforced at the route level" noPadding>
            <div className="flex flex-col divide-y divide-border">
              {users.map((u) => (
                <div key={u.id} className="flex items-center gap-3 px-4 py-3">
                  <AvatarChip name={u.name} color={u.avatarColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{u.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{u.phone}</p>
                  </div>
                  <Select value={u.role} onValueChange={(v) => updateUserRole(u.id, v as AppUser["role"])}>
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="templates">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {templates.map((t) => (
              <TemplateCard key={t.id} template={t} onSave={updateTemplate} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="billing">
          <SectionCard title="Tax & discount defaults" className="max-w-lg">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tax">Default tax (%)</Label>
                <Input
                  id="tax"
                  type="number"
                  value={taxPct}
                  onChange={(e) => setTaxPct(Number(e.target.value) || 0)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="vip">VIP auto-discount (%)</Label>
                <Input
                  id="vip"
                  type="number"
                  value={vipDiscountPct}
                  onChange={(e) => setVipDiscountPct(Number(e.target.value) || 0)}
                />
              </div>
              <Button className="w-fit gap-1.5" onClick={saveBillingDefaults}>
                <Save className="size-4" />
                Save defaults
              </Button>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="backups">
          <SectionCard title="Backup status" className="max-w-lg">
            <div className="flex items-center gap-3 rounded-xl bg-success/10 p-3.5">
              <CheckCircle2 className="size-5 shrink-0 text-success" />
              <div>
                <p className="text-sm font-medium text-foreground">Last backup succeeded</p>
                <p className="text-xs text-muted-foreground">{lastBackup} · retained 30 daily + 12 monthly</p>
              </div>
            </div>
            <Button variant="outline" className="mt-4 w-fit gap-1.5" onClick={runBackupNow}>
              <DatabaseBackup className="size-4" />
              Backup now
            </Button>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ServiceRow({
  service,
  onToggle,
  onPrice,
}: {
  service: import("@/lib/types").ServiceItem;
  onToggle: (id: string) => void;
  onPrice: (id: string, price: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState(String(service.price));

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{service.name}</p>
        <p className="text-xs text-muted-foreground">{service.category} · {service.estimatedMinutes} min</p>
      </div>
      {editing ? (
        <div className="flex items-center gap-1.5">
          <Input
            className="h-8 w-24"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            autoFocus
          />
          <Button
            size="sm"
            onClick={() => {
              onPrice(service.id, Number(price) || service.price);
              setEditing(false);
            }}
          >
            Save
          </Button>
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary"
        >
          ₹{service.price} <Pencil className="size-3 text-muted-foreground" />
        </button>
      )}
      <Switch checked={service.active} onCheckedChange={() => onToggle(service.id)} />
    </div>
  );
}

function TemplateCard({
  template,
  onSave,
}: {
  template: import("@/lib/types").WaTemplate;
  onSave: (id: string, body: string) => void;
}) {
  const [body, setBody] = useState(template.body);
  const dirty = body !== template.body;

  return (
    <SectionCard>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">{template.name}</p>
        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
          {template.category}
        </span>
      </div>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        className="w-full resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <Button
        size="sm"
        variant="outline"
        className="mt-2 gap-1.5"
        disabled={!dirty}
        onClick={() => onSave(template.id, body)}
      >
        <Save className="size-3.5" />
        Save template
      </Button>
    </SectionCard>
  );
}
