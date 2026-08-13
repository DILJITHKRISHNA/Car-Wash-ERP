"use client";

// Feature hook backing the Profile screen's Preferences section
// (app/(dashboard)/profile/page.tsx). The signed-in user (name/phone/role)
// comes straight from useAuth() — this hook only owns the bits that don't
// have a backend endpoint yet (no `PATCH /users/me/preferences` exists),
// so it's local-only state with the same "give real feedback now, persist
// later" pattern as the Settings screen.

import { useState } from "react";
import { toast } from "sonner";

export interface NotificationPrefs {
  whatsappAlerts: boolean;
  lowStockAlerts: boolean;
  paymentReminders: boolean;
  dailySummaryEmail: boolean;
}

const DEFAULT_PREFS: NotificationPrefs = {
  whatsappAlerts: true,
  lowStockAlerts: true,
  paymentReminders: true,
  dailySummaryEmail: false,
};

export function useProfilePreferences() {
  const [prefs, setPrefs] = useState<NotificationPrefs>(DEFAULT_PREFS);

  function togglePref(key: keyof NotificationPrefs) {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      toast.success(next[key] ? "Notification enabled" : "Notification turned off");
      return next;
    });
  }

  return { prefs, togglePref };
}
