import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import ImageUpload from '@/components/admin/ImageUpload';
import {
  Loader2, Save, User, Briefcase, Share2, Code,
  Plus, Trash2, ChevronDown, ChevronUp
} from 'lucide-react';
import type { SiteProfile, SkillCategory, SocialLinks } from '@/types/portfolio';
import { DEFAULT_PROFILE } from '@/types/portfolio';

const SETTINGS_DOC = 'siteSettings';

// URL validation — empty string is allowed (clears the link)
const isValidUrl = (url: string) => {
  if (!url) return true;
  try { new URL(url); return true; } catch { return false; }
};

// Simple section accordion
const Section = ({
  title, icon: Icon, children, defaultOpen = true,
}: { title: string; icon: React.ElementType; children: React.ReactNode; defaultOpen?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="bg-card border-border">
      <CardHeader
        className="cursor-pointer select-none"
        onClick={() => setOpen((v) => !v)}
      >
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <Icon className="h-5 w-5 text-primary" />
            {title}
          </span>
          {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </CardTitle>
      </CardHeader>
      {open && <CardContent className="space-y-4 pt-0">{children}</CardContent>}
    </Card>
  );
};

const AdminProfile = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state mirrors SiteProfile (minus cvUrl which is managed in AdminResume)
  const [form, setForm] = useState<Omit<SiteProfile, 'cvUrl' | 'updatedAt'>>({
    fullName: DEFAULT_PROFILE.fullName,
    title: DEFAULT_PROFILE.title,
    tagline: DEFAULT_PROFILE.tagline,
    heroBio: DEFAULT_PROFILE.heroBio,
    aboutBio1: DEFAULT_PROFILE.aboutBio1,
    aboutBio2: DEFAULT_PROFILE.aboutBio2,
    aboutBio3: DEFAULT_PROFILE.aboutBio3,
    email: DEFAULT_PROFILE.email,
    phone: DEFAULT_PROFILE.phone,
    location: DEFAULT_PROFILE.location,
    profileImageUrl: DEFAULT_PROFILE.profileImageUrl,
    skills: DEFAULT_PROFILE.skills,
    social: DEFAULT_PROFILE.social,
  });

  const [urlErrors, setUrlErrors] = useState<Partial<Record<keyof SocialLinks, string>>>({});

  // Load existing settings on mount
  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC));
        if (snap.exists()) {
          const data = snap.data();
          setForm((prev) => ({
            ...prev,
            fullName: data.fullName ?? prev.fullName,
            title: data.title ?? prev.title,
            tagline: data.tagline ?? prev.tagline,
            heroBio: data.heroBio ?? prev.heroBio,
            aboutBio1: data.aboutBio1 ?? prev.aboutBio1,
            aboutBio2: data.aboutBio2 ?? prev.aboutBio2,
            aboutBio3: data.aboutBio3 ?? prev.aboutBio3,
            email: data.email ?? prev.email,
            phone: data.phone ?? prev.phone,
            location: data.location ?? prev.location,
            profileImageUrl: data.profileImageUrl ?? prev.profileImageUrl,
            skills: Array.isArray(data.skills) && data.skills.length > 0
              ? data.skills
              : prev.skills,
            social: { ...prev.social, ...(data.social ?? {}) },
          }));
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
        toast({ title: 'Could not load existing profile data', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = <K extends keyof typeof form>(key: K, value: typeof form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const setSocial = (key: keyof SocialLinks, value: string) => {
    const error = isValidUrl(value) ? '' : 'Please enter a valid URL (e.g. https://github.com/username)';
    setUrlErrors((e) => ({ ...e, [key]: error }));
    setForm((f) => ({ ...f, social: { ...f.social, [key]: value } }));
  };

  // Skills CRUD
  const addSkillCategory = () =>
    set('skills', [...form.skills, { title: 'New Category', skills: [] }]);

  const removeSkillCategory = (idx: number) =>
    set('skills', form.skills.filter((_, i) => i !== idx));

  const updateSkillCategory = (idx: number, patch: Partial<SkillCategory>) =>
    set('skills', form.skills.map((c, i) => i === idx ? { ...c, ...patch } : c));

  const handleSkillsText = (idx: number, text: string) =>
    updateSkillCategory(idx, { skills: text.split(',').map((s) => s.trim()).filter(Boolean) });

  const handleSave = async () => {
    // ── Required field validation ──────────────────────────────────────
    if (!form.fullName.trim()) {
      toast({ title: 'Full name is required', variant: 'destructive' }); return;
    }
    if (!form.title.trim()) {
      toast({ title: 'Professional title is required', variant: 'destructive' }); return;
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast({ title: 'Please enter a valid email address', variant: 'destructive' }); return;
    }

    // ── Social URL validation ──────────────────────────────────────────
    const errors: typeof urlErrors = {};
    (Object.entries(form.social) as [keyof SocialLinks, string][]).forEach(([k, v]) => {
      if (!isValidUrl(v)) errors[k] = 'Invalid URL';
    });
    if (Object.keys(errors).length > 0) {
      setUrlErrors(errors);
      toast({ title: 'Please fix URL errors before saving', variant: 'destructive' });
      return;
    }

    setSaving(true);
    try {
      // merge: true preserves cvUrl and any other existing fields
      await setDoc(
        doc(db, 'settings', SETTINGS_DOC),
        { ...form, updatedAt: serverTimestamp() },
        { merge: true },
      );
      toast({ title: 'Profile saved successfully!' });
    } catch (err) {
      toast({ title: 'Failed to save profile', description: String(err), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Profile Management</h1>
          <p className="text-muted-foreground">
            All changes are reflected on the public site immediately after saving.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="btn-glow">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          {saving ? 'Saving…' : 'Save All Changes'}
        </Button>
      </div>

      {/* ── Personal Information ─────────────────────────────────────── */}
      <Section title="Personal Information" icon={User}>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name <span className="text-destructive">*</span></Label>
            <Input id="fullName" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Abdulaziz Aman" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Professional Title <span className="text-destructive">*</span></Label>
            <Input id="title" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Full-Stack Developer" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input id="phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+251 9XX XXX XXX" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Addis Ababa, Ethiopia" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Profile Photo</Label>
          <ImageUpload
            value={form.profileImageUrl}
            onChange={(url) => set('profileImageUrl', url)}
            folder="profile"
            accept="image/*"
            label="Click to upload profile photo"
          />
        </div>
      </Section>

      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <Section title="Hero Section" icon={Briefcase}>
        <div className="space-y-2">
          <Label htmlFor="tagline">Tagline / Motto</Label>
          <Input id="tagline" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder='"Honesty and Creativity"' />
          <p className="text-xs text-muted-foreground">Displayed below your name in the hero section.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="heroBio">Hero Description</Label>
          <Textarea id="heroBio" rows={3} value={form.heroBio} onChange={(e) => set('heroBio', e.target.value)} placeholder="Building exceptional digital experiences…" />
          <p className="text-xs text-muted-foreground">The short paragraph below the tagline in the hero section.</p>
        </div>
      </Section>

      {/* ── About Section ────────────────────────────────────────────── */}
      <Section title="About Me Section" icon={User} defaultOpen={false}>
        {(['aboutBio1', 'aboutBio2', 'aboutBio3'] as const).map((key, i) => (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>Paragraph {i + 1}</Label>
            <Textarea
              id={key}
              rows={4}
              value={form[key]}
              onChange={(e) => set(key, e.target.value)}
              placeholder={`About me paragraph ${i + 1}…`}
            />
          </div>
        ))}
      </Section>

      {/* ── Skills ───────────────────────────────────────────────────── */}
      <Section title="Skills & Technologies" icon={Code} defaultOpen={false}>
        <p className="text-sm text-muted-foreground">Enter each skill category with a comma-separated list of skills.</p>
        <div className="space-y-4">
          {form.skills.map((category, idx) => (
            <div key={idx} className="p-4 bg-secondary/40 rounded-lg space-y-3">
              <div className="flex items-center gap-2">
                <Input
                  value={category.title}
                  onChange={(e) => updateSkillCategory(idx, { title: e.target.value })}
                  placeholder="Category name"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive flex-shrink-0"
                  onClick={() => removeSkillCategory(idx)}
                  aria-label="Remove category"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Skills (comma-separated)</Label>
                <Input
                  value={category.skills.join(', ')}
                  onChange={(e) => handleSkillsText(idx, e.target.value)}
                  placeholder="React, TypeScript, Tailwind CSS"
                />
              </div>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addSkillCategory}>
          <Plus className="mr-2 h-4 w-4" /> Add Category
        </Button>
      </Section>

      {/* ── Social Links ─────────────────────────────────────────────── */}
      <Section title="Social Media Links" icon={Share2} defaultOpen={false}>
        <p className="text-sm text-muted-foreground">
          Leave a field empty to hide that icon from the public site. Enter full URLs including <code className="text-primary">https://</code>.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          {(
            [
              { key: 'github',    label: 'GitHub',      placeholder: 'https://github.com/username' },
              { key: 'linkedin',  label: 'LinkedIn',    placeholder: 'https://linkedin.com/in/username' },
              { key: 'instagram', label: 'Instagram',   placeholder: 'https://instagram.com/username' },
              { key: 'telegram',  label: 'Telegram',    placeholder: 'https://t.me/username' },
              { key: 'twitter',   label: 'X / Twitter', placeholder: 'https://x.com/username' },
              { key: 'facebook',  label: 'Facebook',    placeholder: 'https://facebook.com/username' },
              { key: 'youtube',   label: 'YouTube',     placeholder: 'https://youtube.com/@username' },
            ] as { key: keyof SocialLinks; label: string; placeholder: string }[]
          ).map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-1">
              <Label htmlFor={`social-${key}`}>{label}</Label>
              <Input
                id={`social-${key}`}
                value={form.social[key]}
                onChange={(e) => setSocial(key, e.target.value)}
                placeholder={placeholder}
                className={urlErrors[key] ? 'border-destructive' : ''}
              />
              {urlErrors[key] && (
                <p className="text-xs text-destructive">{urlErrors[key]}</p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* Footer save button */}
      <div className="flex justify-end pb-6">
        <Button onClick={handleSave} disabled={saving} size="lg" className="btn-glow">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          {saving ? 'Saving…' : 'Save All Changes'}
        </Button>
      </div>
    </div>
  );
};

export default AdminProfile;
