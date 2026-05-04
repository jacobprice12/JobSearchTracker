"use client";

import { useState, useCallback } from "react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import Link from "next/link";
import {
  IconUser,
  IconCurrencyDollar,
  IconMapPin,
  IconTarget,
  IconX,
  IconPlus,
  IconArrowLeft,
  IconCheck,
  IconLoader2,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useAppQuery } from "@/hooks/use-app-query";
import { useAppMutation } from "@/hooks/use-app-mutation";
import { useDemoMode } from "@/hooks/use-demo-mode";

// Format number with commas (e.g., 160000 -> "160,000")
function formatWithCommas(value: string): string {
  const num = value.replace(/,/g, "");
  if (!num || isNaN(Number(num))) return value;
  return Number(num).toLocaleString("en-US");
}

// Parse formatted string back to plain number string (e.g., "160,000" -> "160000")
function parseCommas(value: string): string {
  return value.replace(/,/g, "");
}

// Editable list component for managing arrays of strings
function EditableList({
  items,
  onChange,
  placeholder,
  disabled,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  const [newItem, setNewItem] = useState("");

  const handleAdd = () => {
    const trimmed = newItem.trim();
    if (trimmed && !items.includes(trimmed)) {
      onChange([...items, trimmed]);
      setNewItem("");
    }
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm text-primary"
          >
            {item}
            <button
              type="button"
              onClick={() => handleRemove(index)}
              disabled={disabled}
              className="rounded-full p-0.5 hover:bg-primary/20 transition-colors disabled:opacity-50"
            >
              <IconX className="size-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleAdd}
          disabled={disabled || !newItem.trim()}
        >
          <IconPlus className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const settings = useAppQuery(api.settings.get, {});
  const saveSettings = useAppMutation(api.settings.save);
  const { enabled: demoMode } = useDemoMode();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [linkedIn, setLinkedIn] = useState("");
  const [github, setGithub] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [salaryWarning, setSalaryWarning] = useState("");
  const [locations, setLocations] = useState<string[]>([]);
  const [seekingTraits, setSeekingTraits] = useState<string[]>([]);
  const [values, setValues] = useState<string[]>([]);
  const [avoids, setAvoids] = useState<string[]>([]);

  // Track if we've loaded initial data
  const [initialized, setInitialized] = useState(false);

  // Load settings into form when they arrive
  if (settings !== undefined && !initialized) {
    if (settings) {
      setFullName(settings.fullName);
      setEmail(settings.email);
      setPhone(settings.phone ?? "");
      setLinkedIn(settings.linkedIn ?? "");
      setGithub(settings.github ?? "");
      setSalaryMin(settings.salaryMin.toString());
      setSalaryMax(settings.salaryMax.toString());
      setSalaryWarning(settings.salaryWarning.toString());
      setLocations(settings.locations);
      setSeekingTraits(settings.seekingTraits);
      setValues(settings.values);
      setAvoids(settings.avoids);
    }
    setInitialized(true);
  }

  // Wrapper to track changes
  const trackChange = useCallback(<T,>(setter: React.Dispatch<React.SetStateAction<T>>) => {
    return (value: T | ((prev: T) => T)) => {
      setter(value);
      setHasChanges(true);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim()) {
      toast.error("Name and email are required");
      return;
    }

    if (!salaryMin || !salaryMax || !salaryWarning) {
      toast.error("Salary preferences are required");
      return;
    }
    if (demoMode) {
      toast.info("Demo mode: changes are disabled.");
      return;
    }

    setIsSubmitting(true);

    try {
      await saveSettings({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        linkedIn: linkedIn.trim() || undefined,
        github: github.trim() || undefined,
        salaryMin: Number(salaryMin),
        salaryMax: Number(salaryMax),
        salaryWarning: Number(salaryWarning),
        locations,
        seekingTraits,
        values,
        avoids,
      });

      toast.success("Settings saved successfully");
      setHasChanges(false);
    } catch (error) {
      console.error("Save error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to save settings"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = settings === undefined;

  return (
    <div className="min-h-screen bg-background">
      {/* Subtle background pattern */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-muted/30 via-transparent to-transparent" />

      <div className="relative mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <IconArrowLeft className="size-4" />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="mt-2 text-muted-foreground">
            Configure your profile for AI-powered job evaluations and cover letters.
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <IconLoader2 className="size-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Personal Info */}
            <Card className="pt-4 gap-4">
              <CardHeader className="border-b-[1px] pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                    <IconUser className="size-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>
                      Used in cover letters and applications
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      placeholder="Your Name"
                      value={fullName}
                      onChange={(e) => trackChange(setFullName)(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => trackChange(setEmail)(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={phone}
                      onChange={(e) => trackChange(setPhone)(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedIn">LinkedIn URL</Label>
                    <Input
                      id="linkedIn"
                      type="url"
                      placeholder="https://linkedin.com/in/yourprofile"
                      value={linkedIn}
                      onChange={(e) => trackChange(setLinkedIn)(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="github">GitHub URL</Label>
                    <Input
                      id="github"
                      type="url"
                      placeholder="https://github.com/yourusername"
                      value={github}
                      onChange={(e) => trackChange(setGithub)(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Compensation */}
            <Card className="pt-4 gap-4">
              <CardHeader className="border-b-[1px] pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10">
                    <IconCurrencyDollar className="size-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <CardTitle>Compensation Targets</CardTitle>
                    <CardDescription>
                      Used to evaluate job listings and color-code salary badges
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="salaryWarning">Minimum *</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        id="salaryWarning"
                        type="text"
                        inputMode="numeric"
                        placeholder="140,000"
                        value={formatWithCommas(salaryWarning)}
                        onChange={(e) => trackChange(setSalaryWarning)(parseCommas(e.target.value))}
                        disabled={isSubmitting}
                        className="pl-7"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Below this shows a yellow badge
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="salaryMin">Target *</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        id="salaryMin"
                        type="text"
                        inputMode="numeric"
                        placeholder="160,000"
                        value={formatWithCommas(salaryMin)}
                        onChange={(e) => trackChange(setSalaryMin)(parseCommas(e.target.value))}
                        disabled={isSubmitting}
                        className="pl-7"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Your salary goal (green badge)
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="salaryMax">Ideal *</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        id="salaryMax"
                        type="text"
                        inputMode="numeric"
                        placeholder="180,000"
                        value={formatWithCommas(salaryMax)}
                        onChange={(e) => trackChange(setSalaryMax)(parseCommas(e.target.value))}
                        disabled={isSubmitting}
                        className="pl-7"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Best-case for AI evaluation
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Locations */}
            <Card className="pt-4 gap-4">
              <CardHeader className="border-b-[1px] pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10">
                    <IconMapPin className="size-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle>Location Preferences</CardTitle>
                    <CardDescription>
                      Add locations in order of preference (first = most preferred)
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <EditableList
                  items={locations}
                  onChange={trackChange(setLocations)}
                  placeholder="e.g., Remote, New York, San Francisco"
                  disabled={isSubmitting}
                />
              </CardContent>
            </Card>

            {/* Work Preferences */}
            <Card className="pt-4 gap-4">
              <CardHeader className="border-b-[1px] pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10">
                    <IconTarget className="size-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <CardTitle>Work Preferences</CardTitle>
                    <CardDescription>
                      Used to evaluate role fit in job listings
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>What You&apos;re Seeking</Label>
                  <p className="text-xs text-muted-foreground">
                    Traits and qualities you want in your next role
                  </p>
                  <EditableList
                    items={seekingTraits}
                    onChange={trackChange(setSeekingTraits)}
                    placeholder="e.g., High autonomy, End-to-end ownership"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-3">
                  <Label>What You Value</Label>
                  <p className="text-xs text-muted-foreground">
                    Culture and environment preferences
                  </p>
                  <EditableList
                    items={values}
                    onChange={trackChange(setValues)}
                    placeholder="e.g., Fast-paced, Small team, Minimal bureaucracy"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-3">
                  <Label>What You Avoid</Label>
                  <p className="text-xs text-muted-foreground">
                    Red flags and dealbreakers
                  </p>
                  <EditableList
                    items={avoids}
                    onChange={trackChange(setAvoids)}
                    placeholder="e.g., Pure coordination role, Micromanagement"
                    disabled={isSubmitting}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Submit */}
            <div className="flex items-center justify-between rounded-2xl border border-border/60 bg-card p-4">
              <p className={cn(
                "text-sm transition-opacity",
                hasChanges ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground opacity-0"
              )}>
                You have unsaved changes
              </p>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="gap-2"
              >
                {isSubmitting ? (
                  <>
                    <IconLoader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <IconCheck className="size-4" data-icon="inline-start" />
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
