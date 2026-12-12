import { useRef, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Upload, RotateCcw, Save, ExternalLink, KeyRound } from "lucide-react";
import { uploadImageFn } from "@/lib/catalog-store";
import { saveSiteContentFn, resetSiteContentFn } from "@/lib/site-content-store";
import type { SiteContent } from "@/lib/site-content";

const PASS_KEY = "lasertronics_home_editor_passcode";

const inputCls =
  "w-full rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none";
const labelCls = "mb-1 block text-xs font-semibold text-slate-400";
const cardCls = "rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5 space-y-4";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}

function Text({
  label,
  value,
  onChange,
  multiline,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      {multiline ? (
        <textarea className={`${inputCls} min-h-[72px]`} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={inputCls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

function Section({
  title,
  hint,
  visible,
  onVisible,
  children,
}: {
  title: string;
  hint?: string;
  visible?: boolean;
  onVisible?: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <section className={cardCls}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">{title}</h3>
          {hint && <p className="text-xs text-slate-500">{hint}</p>}
        </div>
        {onVisible && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-300">
            <input type="checkbox" checked={!!visible} onChange={(e) => onVisible(e.target.checked)} className="size-4 accent-blue-600" />
            Show on home page
          </label>
        )}
      </div>
      {children}
    </section>
  );
}

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (url: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    try {
      setBusy(true);
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error("Could not read file"));
        r.readAsDataURL(file);
      });
      const rec = await uploadImageFn({ data: { filename: file.name, dataUrl } });
      onChange(rec.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const isVideo = /\.(mp4|webm)$/i.test(value);
  return (
    <Field label={label}>
      <div className="flex items-center gap-3">
        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-700 bg-slate-800">
          {value && !isVideo ? <img src={value} alt="" className="size-full object-cover" /> : <span className="text-[10px] text-slate-500">{isVideo ? "video" : "none"}</span>}
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <input className={inputCls} value={value} placeholder="/uploads/... or https://..." onChange={(e) => onChange(e.target.value)} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-600 disabled:opacity-50"
            >
              <Upload className="size-3.5" />
              {busy ? "Uploading..." : "Upload"}
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handleFile(e.target.files?.[0])} />
          </div>
        </div>
      </div>
    </Field>
  );
}

function ListHeader({ title, onAdd, canAdd = true }: { title: string; onAdd?: () => void; canAdd?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <h4 className="text-sm font-semibold text-slate-200">{title}</h4>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          disabled={!canAdd}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 py-1 text-xs font-semibold text-blue-300 hover:bg-blue-600/30 disabled:opacity-40"
        >
          <Plus className="size-3.5" /> Add
        </button>
      )}
    </div>
  );
}

function ItemBox({ title, onRemove, children }: { title: string; onRemove?: (() => void) | undefined; children: React.ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</span>
        {onRemove && (
          <button type="button" onClick={onRemove} className="cursor-pointer text-rose-400 hover:text-rose-300" aria-label="Remove">
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export function SiteContentEditor({
  initial,
  categories,
}: {
  initial: SiteContent;
  categories: { slug: string; name: string }[];
}) {
  const [c, setC] = useState<SiteContent>(() => structuredClone(initial));
  const [passcode, setPasscode] = useState<string>(() =>
    typeof window === "undefined" ? "" : sessionStorage.getItem(PASS_KEY) || "",
  );
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<"site" | "home" | "about" | "contact">("site");

  const update = (fn: (draft: SiteContent) => void) => {
    setC((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
    setDirty(true);
  };

  const rememberPass = (v: string) => {
    setPasscode(v);
    if (typeof window !== "undefined") sessionStorage.setItem(PASS_KEY, v);
  };

  const requirePass = () => {
    if (!passcode.trim()) {
      toast.error("Enter the server admin passcode first");
      return false;
    }
    return true;
  };

  const save = async () => {
    if (!requirePass()) return;
    try {
      setSaving(true);
      const saved = await saveSiteContentFn({ data: { passcode, content: c } });
      setC(structuredClone(saved));
      setDirty(false);
      toast.success("Website content saved. It is live now.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    if (!requirePass()) return;
    if (!window.confirm("Discard ALL website content edits and go back to the original text and images?")) return;
    try {
      setSaving(true);
      const def = await resetSiteContentFn({ data: { passcode } });
      setC(structuredClone(def));
      setDirty(false);
      toast.success("Website content reset to the original");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setSaving(false);
    }
  };

  const slugOptions = categories.map((x) => (
    <option key={x.slug} value={x.slug}>
      {x.name}
    </option>
  ));

  return (
    <div className="space-y-5">
      {/* Sticky action bar */}
      <div className="sticky top-14 z-20 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/95 p-3 backdrop-blur">
        <div className="flex min-w-[220px] flex-1 items-center gap-2">
          <KeyRound className="size-4 shrink-0 text-slate-500" />
          <input
            type="password"
            className={inputCls}
            placeholder="Server admin passcode (ADMIN_PASSCODE)"
            value={passcode}
            onChange={(e) => rememberPass(e.target.value)}
            autoComplete="off"
          />
        </div>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
        >
          <ExternalLink className="size-3.5" /> View site
        </a>
        <button
          type="button"
          onClick={() => void reset()}
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
        >
          <RotateCcw className="size-3.5" /> Reset to original
        </button>
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving || !dirty}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          <Save className="size-3.5" /> {saving ? "Saving..." : dirty ? "Save changes" : "Saved"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {([
          ["site", "Header & Footer"],
          ["home", "Home page"],
          ["about", "About page"],
          ["contact", "Contact page"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              tab === id ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "home" && (
        <div className="space-y-5">
          <Section title="Browser tab and Google search text (SEO)" hint="Shown in the browser tab and in Google search results.">
            <Text label="Page title" value={c.home.seo.title} onChange={(v) => update((d) => void (d.home.seo.title = v))} />
            <Text label="Description" multiline value={c.home.seo.description} onChange={(v) => update((d) => void (d.home.seo.description = v))} />
          </Section>
      {/* HERO */}
      <Section title="1. Hero (top of the page)">
        <div className="grid gap-3 sm:grid-cols-2">
          <Text label="Title - first word(s)" value={c.home.hero.titleLine1} onChange={(v) => update((d) => void (d.home.hero.titleLine1 = v))} />
          <Text label="Title - highlighted word(s) (blue)" value={c.home.hero.titleAccent} onChange={(v) => update((d) => void (d.home.hero.titleAccent = v))} />
        </div>
        <Text label="Subtitle" multiline value={c.home.hero.subtitle} onChange={(v) => update((d) => void (d.home.hero.subtitle = v))} />
        <div className="grid gap-3 sm:grid-cols-2">
          <ItemBox title="Primary button">
            <Text label="Label" value={c.home.hero.primaryCta.label} onChange={(v) => update((d) => void (d.home.hero.primaryCta.label = v))} />
            <Text label="Link" value={c.home.hero.primaryCta.href} placeholder="/shop" onChange={(v) => update((d) => void (d.home.hero.primaryCta.href = v))} />
          </ItemBox>
          <ItemBox title="Secondary button">
            <Text label="Label" value={c.home.hero.secondaryCta.label} onChange={(v) => update((d) => void (d.home.hero.secondaryCta.label = v))} />
            <Text label="Link" value={c.home.hero.secondaryCta.href} placeholder="#categories" onChange={(v) => update((d) => void (d.home.hero.secondaryCta.href = v))} />
          </ItemBox>
        </div>

        <ListHeader title="Facts under the buttons" onAdd={() => update((d) => void d.home.hero.facts.push({ label: "New fact", detail: "Details" }))} canAdd={c.home.hero.facts.length < 4} />
        <div className="grid gap-3 sm:grid-cols-2">
          {c.home.hero.facts.map((f, i) => (
            <ItemBox key={i} title={`Fact ${i + 1}`} onRemove={() => update((d) => void d.home.hero.facts.splice(i, 1))}>
              <Text label="Title" value={f.label} onChange={(v) => update((d) => void (d.home.hero.facts[i]!.label = v))} />
              <Text label="Detail" value={f.detail} onChange={(v) => update((d) => void (d.home.hero.facts[i]!.detail = v))} />
            </ItemBox>
          ))}
        </div>

        <ListHeader
          title="Hero slideshow"
          onAdd={() => update((d) => void d.home.hero.slides.push({ image: "", alt: "", label: "New slide", slug: categories[0]?.slug ?? "" }))}
          canAdd={c.home.hero.slides.length < 8}
        />
        <div className="grid gap-3 md:grid-cols-2">
          {c.home.hero.slides.map((s, i) => (
            <ItemBox key={i} title={`Slide ${i + 1}`} onRemove={c.home.hero.slides.length > 1 ? () => update((d) => void d.home.hero.slides.splice(i, 1)) : undefined}>
              <ImageField label="Image" value={s.image} onChange={(v) => update((d) => void (d.home.hero.slides[i]!.image = v))} />
              <Text label="Caption" value={s.label} onChange={(v) => update((d) => void (d.home.hero.slides[i]!.label = v))} />
              <Text label="Image description (for accessibility)" value={s.alt} onChange={(v) => update((d) => void (d.home.hero.slides[i]!.alt = v))} />
              <Field label="Links to category">
                <select className={inputCls} value={s.slug} onChange={(e) => update((d) => void (d.home.hero.slides[i]!.slug = e.target.value))}>
                  {slugOptions}
                </select>
              </Field>
            </ItemBox>
          ))}
        </div>
      </Section>

      {/* CATEGORIES */}
      <Section
        title="2. Category tiles"
        hint="The layout has 5 tiles. Tile names default to the category name (edit categories in the Categories tab)."
        visible={c.home.categories.visible}
        onVisible={(v) => update((d) => void (d.home.categories.visible = v))}
      >
        <Text label="Heading" value={c.home.categories.heading} onChange={(v) => update((d) => void (d.home.categories.heading = v))} />
        <Text label="Subheading" multiline value={c.home.categories.subheading} onChange={(v) => update((d) => void (d.home.categories.subheading = v))} />
        <div className="grid gap-3 md:grid-cols-2">
          {c.home.categories.tiles.map((t, i) => (
            <ItemBox key={i} title={`Tile ${i + 1}`}>
              <Field label="Category">
                <select className={inputCls} value={t.slug} onChange={(e) => update((d) => void (d.home.categories.tiles[i]!.slug = e.target.value))}>
                  {slugOptions}
                </select>
              </Field>
              <Text label="Title (leave empty to use the category name)" value={t.title} onChange={(v) => update((d) => void (d.home.categories.tiles[i]!.title = v))} />
              <Text label="Description" value={t.copy} onChange={(v) => update((d) => void (d.home.categories.tiles[i]!.copy = v))} />
              <ImageField label="Image" value={t.image} onChange={(v) => update((d) => void (d.home.categories.tiles[i]!.image = v))} />
            </ItemBox>
          ))}
        </div>
      </Section>

      {/* SHELF */}
      <Section
        title="3. 'On the shelf now' product row"
        hint="The products shown here are picked automatically from your in-stock catalogue."
        visible={c.home.shelf.visible}
        onVisible={(v) => update((d) => void (d.home.shelf.visible = v))}
      >
        <Text label="Heading" value={c.home.shelf.heading} onChange={(v) => update((d) => void (d.home.shelf.heading = v))} />
        <Text label="Subheading" value={c.home.shelf.subheading} onChange={(v) => update((d) => void (d.home.shelf.subheading = v))} />
        <Text label="Last card label" value={c.home.shelf.seeAllLabel} onChange={(v) => update((d) => void (d.home.shelf.seeAllLabel = v))} />
      </Section>

      {/* PROMOS */}
      <Section title="4. Promo banners (2)" visible={c.home.promos.visible} onVisible={(v) => update((d) => void (d.home.promos.visible = v))}>
        <div className="grid gap-3 md:grid-cols-2">
          {c.home.promos.items.map((p, i) => (
            <ItemBox key={i} title={`Banner ${i + 1}`}>
              <ImageField label="Image" value={p.image} onChange={(v) => update((d) => void (d.home.promos.items[i]!.image = v))} />
              <Text label="Image description" value={p.alt} onChange={(v) => update((d) => void (d.home.promos.items[i]!.alt = v))} />
              <Text label="Title" value={p.title} onChange={(v) => update((d) => void (d.home.promos.items[i]!.title = v))} />
              <Text label="Text" multiline value={p.copy} onChange={(v) => update((d) => void (d.home.promos.items[i]!.copy = v))} />
              <Text label="Button label" value={p.ctaLabel} onChange={(v) => update((d) => void (d.home.promos.items[i]!.ctaLabel = v))} />
              <Text label="Button link" value={p.ctaHref} placeholder="/shop" onChange={(v) => update((d) => void (d.home.promos.items[i]!.ctaHref = v))} />
            </ItemBox>
          ))}
        </div>
      </Section>

      {/* BRAND */}
      <Section title="5. Brand statement banner" visible={c.home.brand.visible} onVisible={(v) => update((d) => void (d.home.brand.visible = v))}>
        <Text label="Heading" value={c.home.brand.heading} onChange={(v) => update((d) => void (d.home.brand.heading = v))} />
        <Text label="Text" multiline value={c.home.brand.copy} onChange={(v) => update((d) => void (d.home.brand.copy = v))} />
      </Section>

      {/* REVIEWS */}
      <Section
        title="6. Google reviews"
        hint="The reviews themselves are real Google reviews and are not editable here."
        visible={c.home.reviews.visible}
        onVisible={(v) => update((d) => void (d.home.reviews.visible = v))}
      >
        <Text label="Heading" value={c.home.reviews.heading} onChange={(v) => update((d) => void (d.home.reviews.heading = v))} />
        <Text label="Button label" value={c.home.reviews.buttonLabel} onChange={(v) => update((d) => void (d.home.reviews.buttonLabel = v))} />
      </Section>

      {/* SERVICES */}
      <Section title="7. Services" visible={c.home.services.visible} onVisible={(v) => update((d) => void (d.home.services.visible = v))}>
        <Text label="Heading" value={c.home.services.heading} onChange={(v) => update((d) => void (d.home.services.heading = v))} />
        <Text label="Text" multiline value={c.home.services.copy} onChange={(v) => update((d) => void (d.home.services.copy = v))} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Text label="Button label" value={c.home.services.ctaLabel} onChange={(v) => update((d) => void (d.home.services.ctaLabel = v))} />
          <Text label="Button link" value={c.home.services.ctaHref} placeholder="/contact" onChange={(v) => update((d) => void (d.home.services.ctaHref = v))} />
        </div>
        <ListHeader
          title="Service cards"
          onAdd={() => update((d) => void d.home.services.items.push({ image: "", title: "New service", copy: "Describe this service." }))}
          canAdd={c.home.services.items.length < 8}
        />
        <div className="grid gap-3 md:grid-cols-2">
          {c.home.services.items.map((s, i) => (
            <ItemBox key={i} title={`Card ${i + 1}`} onRemove={c.home.services.items.length > 1 ? () => update((d) => void d.home.services.items.splice(i, 1)) : undefined}>
              <ImageField label="Image" value={s.image} onChange={(v) => update((d) => void (d.home.services.items[i]!.image = v))} />
              <Text label="Title" value={s.title} onChange={(v) => update((d) => void (d.home.services.items[i]!.title = v))} />
              <Text label="Text" multiline value={s.copy} onChange={(v) => update((d) => void (d.home.services.items[i]!.copy = v))} />
            </ItemBox>
          ))}
        </div>
      </Section>

      {/* VISIT */}
      <Section title="8. Visit us (bottom banner)" visible={c.home.visit.visible} onVisible={(v) => update((d) => void (d.home.visit.visible = v))}>
        <Text label="Heading" value={c.home.visit.heading} onChange={(v) => update((d) => void (d.home.visit.heading = v))} />
        <Text label="Address and opening hours" value={c.home.visit.address} onChange={(v) => update((d) => void (d.home.visit.address = v))} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Text label="Directions button label" value={c.home.visit.directionsLabel} onChange={(v) => update((d) => void (d.home.visit.directionsLabel = v))} />
          <Text label="Directions link (Google Maps URL)" value={c.home.visit.directionsUrl} onChange={(v) => update((d) => void (d.home.visit.directionsUrl = v))} />
          <Text label="Phone text" value={c.home.visit.phoneLabel} onChange={(v) => update((d) => void (d.home.visit.phoneLabel = v))} />
          <Text label="Phone link" value={c.home.visit.phoneHref} placeholder="tel:+94777882156" onChange={(v) => update((d) => void (d.home.visit.phoneHref = v))} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Text label="Background video (URL, .mp4)" value={c.home.visit.video} onChange={(v) => update((d) => void (d.home.visit.video = v))} />
          <ImageField label="Video poster image" value={c.home.visit.poster} onChange={(v) => update((d) => void (d.home.visit.poster = v))} />
        </div>
      </Section>
        </div>
      )}
      {tab === "site" && (
        <div className="space-y-5">
          <Section title="1. Logo and brand name (top-left of every page)">
            <ImageField label="Logo image" value={c.site.brand.logoImage} onChange={(v) => update((d) => void (d.site.brand.logoImage = v))} />
            <Text label="Logo description (accessibility)" value={c.site.brand.logoAlt} onChange={(v) => update((d) => void (d.site.brand.logoAlt = v))} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Brand name" value={c.site.brand.name} onChange={(v) => update((d) => void (d.site.brand.name = v))} />
              <Text label="Small line under the name" value={c.site.brand.tagline} onChange={(v) => update((d) => void (d.site.brand.tagline = v))} />
            </div>
          </Section>

          <Section title="2. Header menu" hint="The first item is followed by the Categories dropdown. Mobile menu uses the same items.">
            <ListHeader
              title="Menu items"
              onAdd={() => update((d) => void d.site.header.navItems.push({ label: "New link", href: "/" }))}
              canAdd={c.site.header.navItems.length < 8}
            />
            <div className="grid gap-3 md:grid-cols-2">
              {c.site.header.navItems.map((n, i) => (
                <ItemBox key={i} title={`Item ${i + 1}`} onRemove={c.site.header.navItems.length > 1 ? () => update((d) => void d.site.header.navItems.splice(i, 1)) : undefined}>
                  <Text label="Label" value={n.label} onChange={(v) => update((d) => void (d.site.header.navItems[i]!.label = v))} />
                  <Text label="Link" value={n.href} placeholder="/about" onChange={(v) => update((d) => void (d.site.header.navItems[i]!.href = v))} />
                </ItemBox>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Categories dropdown label" value={c.site.header.categoriesLabel} onChange={(v) => update((d) => void (d.site.header.categoriesLabel = v))} />
              <Text label="Mobile menu: first item label" value={c.site.header.mobileShopAllLabel} onChange={(v) => update((d) => void (d.site.header.mobileShopAllLabel = v))} />
              <Text label="Search box text (desktop)" value={c.site.header.searchPlaceholder} onChange={(v) => update((d) => void (d.site.header.searchPlaceholder = v))} />
              <Text label="Search box text (mobile)" value={c.site.header.mobileSearchPlaceholder} onChange={(v) => update((d) => void (d.site.header.mobileSearchPlaceholder = v))} />
              <Text label="Cart button text (empty cart)" value={c.site.header.cartLabel} onChange={(v) => update((d) => void (d.site.header.cartLabel = v))} />
            </div>
            <ItemBox title="Mobile bottom bar labels">
              <div className="grid gap-3 sm:grid-cols-4">
                <Text label="Home" value={c.site.header.bottomNav.home} onChange={(v) => update((d) => void (d.site.header.bottomNav.home = v))} />
                <Text label="Shop" value={c.site.header.bottomNav.shop} onChange={(v) => update((d) => void (d.site.header.bottomNav.shop = v))} />
                <Text label="Cart" value={c.site.header.bottomNav.cart} onChange={(v) => update((d) => void (d.site.header.bottomNav.cart = v))} />
                <Text label="Contact" value={c.site.header.bottomNav.contact} onChange={(v) => update((d) => void (d.site.header.bottomNav.contact = v))} />
              </div>
            </ItemBox>
          </Section>

          <Section title="3. Store contact details (footer and mobile menu)">
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Phone text" value={c.site.contact.phoneLabel} onChange={(v) => update((d) => void (d.site.contact.phoneLabel = v))} />
              <Text label="Phone link" value={c.site.contact.phoneHref} placeholder="tel:+94777882156" onChange={(v) => update((d) => void (d.site.contact.phoneHref = v))} />
              <Text label="Email" value={c.site.contact.email} onChange={(v) => update((d) => void (d.site.contact.email = v))} />
              <Text label="Google Maps link" value={c.site.contact.mapUrl} onChange={(v) => update((d) => void (d.site.contact.mapUrl = v))} />
            </div>
            <Text label="Address (one line per row)" multiline value={c.site.contact.address} onChange={(v) => update((d) => void (d.site.contact.address = v))} />
            <Text label="Opening hours" value={c.site.contact.hours} onChange={(v) => update((d) => void (d.site.contact.hours = v))} />
          </Section>

          <Section title="4. Footer">
            <Text label="Footer sentence (top-left)" multiline value={c.site.footer.tagline} onChange={(v) => update((d) => void (d.site.footer.tagline = v))} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="'Shop' column title" value={c.site.footer.shopHeading} onChange={(v) => update((d) => void (d.site.footer.shopHeading = v))} />
              <Text label="Last link in Shop column" value={c.site.footer.allProductsLabel} onChange={(v) => update((d) => void (d.site.footer.allProductsLabel = v))} />
              <Text label="'Company' column title" value={c.site.footer.companyHeading} onChange={(v) => update((d) => void (d.site.footer.companyHeading = v))} />
              <Text label="'Visit or call' column title" value={c.site.footer.visitHeading} onChange={(v) => update((d) => void (d.site.footer.visitHeading = v))} />
              <Text label="Big watermark word" value={c.site.footer.wordmark} onChange={(v) => update((d) => void (d.site.footer.wordmark = v))} />
              <Text label="Copyright line" value={c.site.footer.copyright} onChange={(v) => update((d) => void (d.site.footer.copyright = v))} />
            </div>
            <ListHeader
              title="Company column links"
              onAdd={() => update((d) => void d.site.footer.companyLinks.push({ label: "New link", href: "/" }))}
              canAdd={c.site.footer.companyLinks.length < 8}
            />
            <div className="grid gap-3 md:grid-cols-2">
              {c.site.footer.companyLinks.map((l, i) => (
                <ItemBox key={i} title={`Link ${i + 1}`} onRemove={() => update((d) => void d.site.footer.companyLinks.splice(i, 1))}>
                  <Text label="Label" value={l.label} onChange={(v) => update((d) => void (d.site.footer.companyLinks[i]!.label = v))} />
                  <Text label="Link" value={l.href} placeholder="/about" onChange={(v) => update((d) => void (d.site.footer.companyLinks[i]!.href = v))} />
                </ItemBox>
              ))}
            </div>
          </Section>

          <Section
            title="5. Footer credit line (bottom of every page)"
            hint='Shown as: "<text before link> <link text>". The link text opens the link below in a new tab.'
            visible={c.site.footer.credit.visible}
            onVisible={(v) => update((d) => void (d.site.footer.credit.visible = v))}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Text label="Text before the link" value={c.site.footer.credit.prefix} onChange={(v) => update((d) => void (d.site.footer.credit.prefix = v))} />
              <Text label="Link text" value={c.site.footer.credit.label} onChange={(v) => update((d) => void (d.site.footer.credit.label = v))} />
              <Text label="Link address (URL)" value={c.site.footer.credit.url} placeholder="https://valgrowlabs.com/" onChange={(v) => update((d) => void (d.site.footer.credit.url = v))} />
            </div>
          </Section>
        </div>
      )}

      {tab === "about" && (
        <div className="space-y-5">
          <Section title="Browser tab and Google search text (SEO)">
            <Text label="Page title" value={c.about.seo.title} onChange={(v) => update((d) => void (d.about.seo.title = v))} />
            <Text label="Description" multiline value={c.about.seo.description} onChange={(v) => update((d) => void (d.about.seo.description = v))} />
          </Section>
          <Section title="Top of the page">
            <Text label="Heading" value={c.about.heading} onChange={(v) => update((d) => void (d.about.heading = v))} />
            <Text label="Intro text" multiline value={c.about.intro} onChange={(v) => update((d) => void (d.about.intro = v))} />
            <ImageField label="Wide photo" value={c.about.heroImage} onChange={(v) => update((d) => void (d.about.heroImage = v))} />
            <Text label="Photo description" value={c.about.heroImageAlt} onChange={(v) => update((d) => void (d.about.heroImageAlt = v))} />
          </Section>
          <Section title="Big statement">
            <Text label="Statement (dark text)" multiline value={c.about.statement} onChange={(v) => update((d) => void (d.about.statement = v))} />
            <Text label="Statement (grey text)" multiline value={c.about.statementMuted} onChange={(v) => update((d) => void (d.about.statementMuted = v))} />
          </Section>
          <Section title="Photo and principles">
            <ImageField label="Left photo" value={c.about.boardImage} onChange={(v) => update((d) => void (d.about.boardImage = v))} />
            <Text label="Photo description" value={c.about.boardImageAlt} onChange={(v) => update((d) => void (d.about.boardImageAlt = v))} />
            <ListHeader
              title="Principle cards"
              onAdd={() => update((d) => void d.about.principles.push({ title: "New principle", copy: "Describe it." }))}
              canAdd={c.about.principles.length < 8}
            />
            <div className="grid gap-3 md:grid-cols-2">
              {c.about.principles.map((p, i) => (
                <ItemBox key={i} title={`Card ${i + 1}`} onRemove={() => update((d) => void d.about.principles.splice(i, 1))}>
                  <Text label="Title" value={p.title} onChange={(v) => update((d) => void (d.about.principles[i]!.title = v))} />
                  <Text label="Text" multiline value={p.copy} onChange={(v) => update((d) => void (d.about.principles[i]!.copy = v))} />
                </ItemBox>
              ))}
            </div>
          </Section>
          <Section title="Visit us block (bottom)">
            <Text label="Heading" value={c.about.visit.heading} onChange={(v) => update((d) => void (d.about.visit.heading = v))} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Address line" value={c.about.visit.address} onChange={(v) => update((d) => void (d.about.visit.address = v))} />
              <Text label="Opening hours line" value={c.about.visit.hours} onChange={(v) => update((d) => void (d.about.visit.hours = v))} />
              <Text label="Button label" value={c.about.visit.ctaLabel} onChange={(v) => update((d) => void (d.about.visit.ctaLabel = v))} />
              <Text label="Button link" value={c.about.visit.ctaHref} placeholder="/contact" onChange={(v) => update((d) => void (d.about.visit.ctaHref = v))} />
            </div>
            <ImageField label="Photo" value={c.about.visit.image} onChange={(v) => update((d) => void (d.about.visit.image = v))} />
            <Text label="Photo description" value={c.about.visit.imageAlt} onChange={(v) => update((d) => void (d.about.visit.imageAlt = v))} />
          </Section>
        </div>
      )}

      {tab === "contact" && (
        <div className="space-y-5">
          <Section title="Browser tab and Google search text (SEO)">
            <Text label="Page title" value={c.contact.seo.title} onChange={(v) => update((d) => void (d.contact.seo.title = v))} />
            <Text label="Description" multiline value={c.contact.seo.description} onChange={(v) => update((d) => void (d.contact.seo.description = v))} />
          </Section>
          <Section title="Top of the page">
            <Text label="Heading" value={c.contact.heading} onChange={(v) => update((d) => void (d.contact.heading = v))} />
            <Text label="Intro text" multiline value={c.contact.intro} onChange={(v) => update((d) => void (d.contact.intro = v))} />
          </Section>
          <Section title="Contact cards (4)" hint="Leave the link empty to make a card non-clickable (for example opening hours).">
            <div className="grid gap-3 md:grid-cols-2">
              {c.contact.details.map((dt, i) => (
                <ItemBox key={i} title={`Card ${i + 1}`}>
                  <Text label="Label" value={dt.label} onChange={(v) => update((d) => void (d.contact.details[i]!.label = v))} />
                  <Text label="Value" value={dt.value} onChange={(v) => update((d) => void (d.contact.details[i]!.value = v))} />
                  <Text label="Link" value={dt.href} placeholder="tel:+94... or mailto:... or https://..." onChange={(v) => update((d) => void (d.contact.details[i]!.href = v))} />
                </ItemBox>
              ))}
            </div>
          </Section>
          <Section title="Message form" hint="Messages open in the visitor's email app, addressed to the email below.">
            <Text label="Email that receives the messages" value={c.contact.email} onChange={(v) => update((d) => void (d.contact.email = v))} />
            <Text label="Form heading" value={c.contact.formHeading} onChange={(v) => update((d) => void (d.contact.formHeading = v))} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Name field label" value={c.contact.nameLabel} onChange={(v) => update((d) => void (d.contact.nameLabel = v))} />
              <Text label="Email field label" value={c.contact.emailLabel} onChange={(v) => update((d) => void (d.contact.emailLabel = v))} />
              <Text label="Phone field label" value={c.contact.phoneLabel} onChange={(v) => update((d) => void (d.contact.phoneLabel = v))} />
              <Text label="'(optional)' text" value={c.contact.optionalLabel} onChange={(v) => update((d) => void (d.contact.optionalLabel = v))} />
              <Text label="Message field label" value={c.contact.messageLabel} onChange={(v) => update((d) => void (d.contact.messageLabel = v))} />
              <Text label="Hint under message" value={c.contact.messageHint} onChange={(v) => update((d) => void (d.contact.messageHint = v))} />
              <Text label="Send button" value={c.contact.submitLabel} onChange={(v) => update((d) => void (d.contact.submitLabel = v))} />
              <Text label="'Write another' button" value={c.contact.writeAnotherLabel} onChange={(v) => update((d) => void (d.contact.writeAnotherLabel = v))} />
            </div>
            <Text label="After sending: title" value={c.contact.successTitle} onChange={(v) => update((d) => void (d.contact.successTitle = v))} />
            <Text label="After sending: text ({email} becomes the email address)" multiline value={c.contact.successText} onChange={(v) => update((d) => void (d.contact.successText = v))} />
          </Section>
        </div>
      )}
    </div>
  );
}
