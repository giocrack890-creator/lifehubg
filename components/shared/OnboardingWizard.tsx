"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSettingsStore, defaultSettings } from "@/store/settingsStore";
import { useHydration } from "@/hooks/useHydration";
import { AREAS } from "@/lib/constants";
import type { Area } from "@/lib/types";
import { cn } from "@/lib/utils";

export function OnboardingWizard() {
  const hydrated = useHydration();
  const { settings: rawSettings, updateSettings, setOnboardingComplete } =
    useSettingsStore();
  const settings = rawSettings ?? defaultSettings;
  const [step, setStep] = useState(0);
  const [name, setName] = useState(settings.name);
  const [areas, setAreas] = useState<Area[]>(settings.areasOfInterest ?? []);

  if (!hydrated || settings.onboardingComplete) return null;

  const toggleArea = (a: Area) => {
    setAreas((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  };

  const finish = () => {
    updateSettings({
      name: name.trim(),
      areasOfInterest: areas,
      onboardingComplete: true,
    });
    setOnboardingComplete(true);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle>Bienvenido a LifeHub</CardTitle>
              <CardDescription>Tu hub central de vida. Configuremos tu espacio.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="shrink-0" onClick={() => setOnboardingComplete(true)}>
              Saltar
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 0 && (
            <>
              <div>
                <Label>¿Cómo te llamas?</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                  autoFocus
                />
              </div>
              <Button
                className="w-full"
                onClick={() => setStep(1)}
                disabled={!name.trim()}
              >
                Continuar
              </Button>
            </>
          )}
          {step === 1 && (
            <>
              <p className="text-sm text-muted-foreground">¿Qué áreas te interesan?</p>
              <div className="flex flex-wrap gap-2">
                {AREAS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleArea(a.id)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-sm border transition-colors",
                      areas.includes(a.id)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "hover:bg-accent"
                    )}
                    style={
                      areas.includes(a.id) ? {} : { borderColor: `${a.color}40` }
                    }
                  >
                    {a.label}
                  </button>
                ))}
              </div>
              <Button className="w-full" onClick={finish}>
                Empezar
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
