import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings, Palette, Globe, Star, CheckCircle, RefreshCw } from "lucide-react";
import { useTheme, AppTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/hooks/use-toast";

const COLOR_PRESETS = [
  { name: "وردي ساطع", primary: "333 100% 65%", accent: "262.1 83.3% 57.8%", sidebar: "222.2 47% 8%" },
  { name: "أزرق ملكي", primary: "217 91% 60%", accent: "262.1 83.3% 57.8%", sidebar: "220 40% 7%" },
  { name: "أخضر زمردي", primary: "158 64% 52%", accent: "217 91% 60%", sidebar: "220 40% 7%" },
  { name: "بنفسجي عميق", primary: "270 91% 65%", accent: "333 100% 65%", sidebar: "260 40% 8%" },
  { name: "برتقالي ذهبي", primary: "38 92% 58%", accent: "25 95% 53%", sidebar: "220 40% 7%" },
  { name: "أحمر ياقوت", primary: "350 89% 60%", accent: "262.1 83.3% 57.8%", sidebar: "220 40% 7%" },
  { name: "سماوي", primary: "190 95% 55%", accent: "217 91% 60%", sidebar: "210 40% 7%" },
  { name: "وردي فاتح", primary: "320 100% 70%", accent: "290 70% 60%", sidebar: "280 30% 8%" },
];

function ColorSwatch({ hsl, label, onChange }: { hsl: string; label: string; onChange: (v: string) => void }) {
  const [h, s, l] = hsl.split(" ").map(parseFloat);

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-white/80">{label}</label>
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl border-2 border-white/20 shadow-lg shrink-0"
          style={{ backgroundColor: `hsl(${hsl})` }}
        />
        <div className="flex-1 grid grid-cols-3 gap-1.5">
          {[
            { label: "H", val: h, min: 0, max: 360, key: 0 },
            { label: "S", val: s, min: 0, max: 100, key: 1 },
            { label: "L", val: l, min: 0, max: 100, key: 2 },
          ].map((c) => (
            <div key={c.key} className="space-y-0.5">
              <span className="text-[9px] text-muted-foreground font-bold">{c.label}</span>
              <input
                type="range"
                min={c.min}
                max={c.max}
                value={c.val || 0}
                onChange={(e) => {
                  const parts = hsl.split(" ").map(parseFloat);
                  parts[c.key] = parseFloat(e.target.value);
                  onChange(parts.map((p, i) => i === 0 ? Math.round(p) : p.toFixed(1)).join(" "));
                }}
                className="w-full h-1.5 accent-primary"
              />
              <span className="text-[10px] text-muted-foreground">{Math.round(c.val)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { theme, updateTheme, saveTheme } = useTheme();
  const { toast } = useToast();
  const [localTheme, setLocalTheme] = useState<AppTheme>({ ...theme });
  const [saved, setSaved] = useState(false);

  const handleApplyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setLocalTheme(t => ({
      ...t,
      primaryColor: preset.primary,
      accentColor: preset.accent,
      sidebarColor: preset.sidebar,
    }));
    updateTheme({
      primaryColor: preset.primary,
      accentColor: preset.accent,
      sidebarColor: preset.sidebar,
    });
  };

  const handleSave = () => {
    updateTheme(localTheme);
    saveTheme();
    setSaved(true);
    toast({ title: "تم الحفظ", description: "تم حفظ إعدادات التطبيق بنجاح" });
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    const defaults = {
      appName: "نجيك",
      appWebsite: "https://njik.sa",
      primaryColor: "333 100% 65%",
      accentColor: "262.1 83.3% 57.8%",
      sidebarColor: "222.2 47% 8%",
    };
    setLocalTheme(defaults);
    updateTheme(defaults);
    toast({ title: "تم الإعادة", description: "تم إعادة الإعدادات للافتراضية" });
  };

  const handleChange = (key: keyof AppTheme, val: string) => {
    setLocalTheme(t => ({ ...t, [key]: val }));
    updateTheme({ [key]: val });
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-orange-500/10 rounded-2xl border border-orange-500/20">
            <Settings className="w-7 h-7 text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">إعدادات التطبيق</h1>
            <p className="text-muted-foreground text-sm mt-0.5">تخصيص ألوان وبيانات التطبيق</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset} className="border-white/10 gap-2 text-sm">
            <RefreshCw className="w-4 h-4" /> إعادة تعيين
          </Button>
          <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 gap-2">
            {saved ? <CheckCircle className="w-4 h-4" /> : null}
            حفظ الإعدادات
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* App identity */}
        <div className="lg:col-span-1 space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Star className="w-4 h-4 text-primary" /> هوية التطبيق
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/80">اسم التطبيق</label>
                <Input
                  value={localTheme.appName}
                  onChange={e => handleChange("appName", e.target.value)}
                  placeholder="نجيك"
                  className="bg-black/30 h-9 text-sm font-bold"
                  dir="rtl"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/80 flex items-center gap-1">
                  <Globe className="w-3 h-3" /> الموقع الإلكتروني
                </label>
                <Input
                  value={localTheme.appWebsite}
                  onChange={e => handleChange("appWebsite", e.target.value)}
                  placeholder="https://njik.sa"
                  className="bg-black/30 h-9 text-sm"
                  dir="ltr"
                />
              </div>

              {/* Preview card */}
              <div className="mt-4 p-4 rounded-xl border border-white/10 bg-white/5">
                <p className="text-xs text-muted-foreground mb-3 font-semibold">معاينة الشريط الجانبي</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, hsl(${localTheme.primaryColor}), hsl(${localTheme.accentColor}))` }}>
                    <Star className="w-5 h-5 text-white fill-white" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">{localTheme.appName || "نجيك"}</p>
                    <p className="text-[10px] text-muted-foreground">{localTheme.appWebsite}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Color preview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Palette className="w-4 h-4 text-accent" /> معاينة الألوان
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-16 rounded-xl overflow-hidden" style={{ background: `linear-gradient(135deg, hsl(${localTheme.primaryColor}), hsl(${localTheme.accentColor}))` }} />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-10 rounded-lg" style={{ backgroundColor: `hsl(${localTheme.primaryColor})` }}>
                  <div className="h-full flex items-center justify-center text-xs font-bold text-white">اللون الأساسي</div>
                </div>
                <div className="h-10 rounded-lg" style={{ backgroundColor: `hsl(${localTheme.accentColor})` }}>
                  <div className="h-full flex items-center justify-center text-xs font-bold text-white">لون التمييز</div>
                </div>
              </div>
              <div className="p-3 rounded-xl" style={{ backgroundColor: `hsl(${localTheme.sidebarColor})` }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: `hsl(${localTheme.primaryColor})` }} />
                  <span className="text-xs text-white/70">لون الشريط الجانبي</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Colors */}
        <div className="lg:col-span-2 space-y-5">
          {/* Presets */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Palette className="w-4 h-4 text-primary" /> الألوان الجاهزة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-3">
                {COLOR_PRESETS.map((preset) => {
                  const isActive = localTheme.primaryColor === preset.primary;
                  return (
                    <button
                      key={preset.name}
                      onClick={() => handleApplyPreset(preset)}
                      className={`relative group flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all duration-200 ${
                        isActive ? "border-primary bg-primary/10" : "border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-xl shadow-lg"
                        style={{ background: `linear-gradient(135deg, hsl(${preset.primary}), hsl(${preset.accent}))` }}
                      />
                      <span className="text-[10px] font-bold text-muted-foreground text-center leading-tight">{preset.name}</span>
                      {isActive && (
                        <div className="absolute top-1.5 left-1.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                          <CheckCircle className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Custom sliders */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">تخصيص الألوان يدوياً</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <ColorSwatch
                hsl={localTheme.primaryColor}
                label="اللون الأساسي (Primary)"
                onChange={v => handleChange("primaryColor", v)}
              />
              <ColorSwatch
                hsl={localTheme.accentColor}
                label="لون التمييز (Accent)"
                onChange={v => handleChange("accentColor", v)}
              />
              <ColorSwatch
                hsl={localTheme.sidebarColor}
                label="لون الشريط الجانبي"
                onChange={v => handleChange("sidebarColor", v)}
              />
            </CardContent>
          </Card>

          {/* Firebase connection info */}
          <Card className="border-yellow-500/20 bg-yellow-500/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Settings className="w-4 h-4 text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-yellow-400">اتصال Firebase</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    لتفعيل الاتصال الحقيقي بقاعدة البيانات، أضف مفتاح <code className="bg-black/30 px-1 rounded text-yellow-300">FIREBASE_SERVICE_ACCOUNT_JSON</code> في إعدادات البيئة. حتى ذلك الحين، يعمل التطبيق بنمو تجريبي.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
