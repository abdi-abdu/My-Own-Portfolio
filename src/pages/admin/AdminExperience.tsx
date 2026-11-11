import { useEffect, useState } from 'react';
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc,
  doc, serverTimestamp, orderBy, query,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Loader2, Briefcase, MapPin, Calendar } from 'lucide-react';
import type { Experience } from '@/types/portfolio';

const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Freelance', 'Internship', 'Contract', 'Volunteer'];

const emptyForm = () => ({
  position: '',
  organization: '',
  employmentType: 'Full-time',
  location: '',
  startDate: '',
  endDate: '',
  isPresent: false,
  description: '',
  technologies: '',
  published: true,
  order: 0,
});

const formatDate = (iso: string) => {
  if (!iso) return '';
  const [year, month] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(month, 10) - 1]} ${year}`;
};

const AdminExperience = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<Experience | null>(null);
  const [formData, setFormData] = useState(emptyForm());
  const { toast } = useToast();

  const fetchExperiences = async () => {
    try {
      const q = query(collection(db, 'experiences'), orderBy('order', 'asc'));
      const snap = await getDocs(q);
      setExperiences(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Experience)));
    } catch (err) {
      console.error('Error fetching experiences:', err);
      toast({ title: 'Failed to load experiences', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchExperiences(); }, []);

  const resetForm = () => {
    setFormData({ ...emptyForm(), order: experiences.length });
    setEditingExp(null);
  };

  const handleEdit = (exp: Experience) => {
    setEditingExp(exp);
    setFormData({
      position: exp.position,
      organization: exp.organization,
      employmentType: exp.employmentType,
      location: exp.location,
      startDate: exp.startDate,
      endDate: exp.endDate,
      isPresent: exp.isPresent,
      description: exp.description,
      technologies: exp.technologies.join(', '),
      published: exp.published,
      order: exp.order,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.position.trim()) { toast({ title: 'Position is required', variant: 'destructive' }); return; }
    if (!formData.organization.trim()) { toast({ title: 'Organization is required', variant: 'destructive' }); return; }
    if (!formData.startDate) { toast({ title: 'Start date is required', variant: 'destructive' }); return; }

    const payload = {
      position: formData.position.trim(),
      organization: formData.organization.trim(),
      employmentType: formData.employmentType,
      location: formData.location.trim(),
      startDate: formData.startDate,
      endDate: formData.isPresent ? '' : formData.endDate,
      isPresent: formData.isPresent,
      description: formData.description.trim(),
      technologies: formData.technologies.split(',').map((s) => s.trim()).filter(Boolean),
      published: formData.published,
      order: formData.order,
    };

    try {
      if (editingExp) {
        await updateDoc(doc(db, 'experiences', editingExp.id), payload);
        toast({ title: 'Experience updated!' });
      } else {
        await addDoc(collection(db, 'experiences'), { ...payload, createdAt: serverTimestamp() });
        toast({ title: 'Experience created!' });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchExperiences();
    } catch (err) {
      toast({ title: 'Error saving experience', description: String(err), variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this experience entry? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'experiences', id));
      toast({ title: 'Experience deleted' });
      fetchExperiences();
    } catch {
      toast({ title: 'Error deleting experience', variant: 'destructive' });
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
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Experience</h1>
          <p className="text-muted-foreground">Manage your work history shown on the portfolio.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="btn-glow"><Plus className="mr-2 h-4 w-4" />Add Experience</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingExp ? 'Edit Experience' : 'Add New Experience'}</DialogTitle>
              <DialogDescription>
                {editingExp
                  ? 'Update the details for this experience entry.'
                  : 'Add a new work experience entry to your portfolio.'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="exp-position">Position / Job Title <span className="text-destructive">*</span></Label>
                  <Input id="exp-position" value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value })} placeholder="Full-Stack Developer" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exp-org">Organization / Company <span className="text-destructive">*</span></Label>
                  <Input id="exp-org" value={formData.organization} onChange={(e) => setFormData({ ...formData, organization: e.target.value })} placeholder="Haramaya University" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exp-type">Employment Type</Label>
                  <select
                    id="exp-type"
                    value={formData.employmentType}
                    onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exp-loc">Location</Label>
                  <Input id="exp-loc" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Addis Ababa, Ethiopia" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exp-start">Start Date <span className="text-destructive">*</span></Label>
                  <Input id="exp-start" type="month" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exp-end">End Date</Label>
                  <Input id="exp-end" type="month" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} disabled={formData.isPresent} />
                  <div className="flex items-center gap-2">
                    <Switch id="exp-present" checked={formData.isPresent} onCheckedChange={(v) => setFormData({ ...formData, isPresent: v, endDate: v ? '' : formData.endDate })} />
                    <Label htmlFor="exp-present" className="text-sm">Currently working here</Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="exp-desc">Description / Responsibilities</Label>
                <Textarea id="exp-desc" rows={4} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe your role and responsibilities…" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="exp-tech">Technologies Used (comma-separated)</Label>
                <Input id="exp-tech" value={formData.technologies} onChange={(e) => setFormData({ ...formData, technologies: e.target.value })} placeholder="React, Firebase, TypeScript" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="exp-order">Display Order</Label>
                  <Input id="exp-order" type="number" value={formData.order} onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="flex items-center gap-2 pt-7">
                  <Switch id="exp-pub" checked={formData.published} onCheckedChange={(v) => setFormData({ ...formData, published: v })} />
                  <Label htmlFor="exp-pub">Published</Label>
                </div>
              </div>

              <Button type="submit" className="w-full">{editingExp ? 'Update Experience' : 'Create Experience'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {experiences.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-12 text-center">
            <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No experience entries yet. Add your first!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {experiences.map((exp) => (
            <Card key={exp.id} className="bg-card border-border">
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold text-foreground">{exp.position}</h3>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-sm text-foreground">{exp.organization}</span>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${exp.published ? 'bg-green-500/20 text-green-400' : 'bg-muted text-muted-foreground'}`}>
                      {exp.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2 flex-wrap">
                    {exp.employmentType && <span className="flex items-center gap-1"><Briefcase size={12} />{exp.employmentType}</span>}
                    {exp.location && <span className="flex items-center gap-1"><MapPin size={12} />{exp.location}</span>}
                    <span className="flex items-center gap-1"><Calendar size={12} />{formatDate(exp.startDate)} — {exp.isPresent ? 'Present' : formatDate(exp.endDate)}</span>
                  </div>
                  {exp.description && <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{exp.description}</p>}
                  {exp.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {exp.technologies.map((t) => (
                        <span key={t} className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-full">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(exp)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(exp.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminExperience;
