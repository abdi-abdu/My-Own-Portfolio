import { useEffect, useState } from 'react';
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc,
  doc, setDoc, serverTimestamp, orderBy, query,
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
import { Plus, Pencil, Trash2, Loader2, Layers, Download } from 'lucide-react';
import type { Service } from '@/types/portfolio';

// A representative list of lucide icon names the admin can type in.
const ICON_HINT = 'Layout, Database, Layers, Palette, Plug, FileText, Code, Globe, Shield, Zap, Cpu, Server';

/**
 * The six original hard-coded services, preserved exactly from
 * src/components/Services.tsx → FALLBACK_SERVICES.
 *
 * Each entry uses a stable slug as a Firestore document ID so that
 * re-running the seed never creates duplicates — setDoc() with merge:false
 * on an existing ID simply overwrites with identical data.
 */
const DEFAULT_SERVICES: Array<{
  id: string;
  title: string;
  description: string;
  icon: string;
  technologies: string[];
  published: boolean;
  order: number;
}> = [
  {
    id: 'default-frontend-development',
    title: 'Frontend Development',
    description: 'Building responsive, performant, and accessible web interfaces using React and modern CSS frameworks.',
    icon: 'Layout',
    technologies: [],
    published: true,
    order: 0,
  },
  {
    id: 'default-firebase-backend',
    title: 'Firebase Backend',
    description: 'Complete Firebase integration including Authentication, Firestore, Cloud Functions, and Hosting.',
    icon: 'Database',
    technologies: [],
    published: true,
    order: 1,
  },
  {
    id: 'default-fullstack-applications',
    title: 'Full-Stack Applications',
    description: 'End-to-end development from database design to deployment, delivering complete web solutions.',
    icon: 'Layers',
    technologies: [],
    published: true,
    order: 2,
  },
  {
    id: 'default-uiux-design',
    title: 'UI/UX Design',
    description: 'Creating intuitive and visually appealing interfaces with focus on user experience and accessibility.',
    icon: 'Palette',
    technologies: [],
    published: true,
    order: 3,
  },
  {
    id: 'default-api-integration',
    title: 'API Integration',
    description: 'Seamless integration with third-party APIs, payment gateways, and external services.',
    icon: 'Plug',
    technologies: [],
    published: true,
    order: 4,
  },
  {
    id: 'default-technical-writing',
    title: 'Technical Writing',
    description: 'Clear documentation, tutorials, and content that makes complex technology understandable.',
    icon: 'FileText',
    technologies: [],
    published: true,
    order: 5,
  },
];

const emptyForm = () => ({
  title: '',
  description: '',
  icon: 'Layers',
  technologies: '',
  published: true,
  order: 0,
});

const AdminServices = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState(emptyForm());
  const { toast } = useToast();

  const fetchServices = async () => {
    try {
      const q = query(collection(db, 'services'), orderBy('order', 'asc'));
      const snap = await getDocs(q);
      setServices(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Service)));
    } catch (err) {
      console.error('Error fetching services:', err);
      toast({ title: 'Failed to load services', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchServices(); }, []);

  /**
   * Seeds the six original services into Firestore using stable document IDs.
   *
   * - Uses setDoc() with explicit IDs — running this more than once writes
   *   identical data to the same document IDs, so it is fully idempotent.
   * - Only seeds documents whose stable ID does not already exist in Firestore
   *   (we check the existing list before writing).
   * - Never modifies or deletes documents with other IDs (admin-created ones).
   */
  const handleSeedDefaults = async () => {
    if (!confirm(
      'This will add the 6 original default services to Firestore.\n\n' +
      'Existing services will not be modified.\n' +
      'Default services that already exist will be skipped.\n\n' +
      'Continue?'
    )) return;

    setSeeding(true);
    try {
      // Build a set of existing document IDs to avoid overwriting anything
      const existingIds = new Set(services.map((s) => s.id));

      const toSeed = DEFAULT_SERVICES.filter((s) => !existingIds.has(s.id));

      if (toSeed.length === 0) {
        toast({ title: 'All default services already exist — nothing to seed.' });
        setSeeding(false);
        return;
      }

      await Promise.all(
        toSeed.map((svc) =>
          setDoc(doc(db, 'services', svc.id), {
            title: svc.title,
            description: svc.description,
            icon: svc.icon,
            technologies: svc.technologies,
            published: svc.published,
            order: svc.order,
            createdAt: serverTimestamp(),
          })
        )
      );

      toast({ title: `Seeded ${toSeed.length} default service${toSeed.length > 1 ? 's' : ''} successfully!` });
      fetchServices();
    } catch (err) {
      toast({ title: 'Seed failed', description: String(err), variant: 'destructive' });
    } finally {
      setSeeding(false);
    }
  };

  const resetForm = () => {
    setFormData({ ...emptyForm(), order: services.length });
    setEditingService(null);
  };

  const handleEdit = (svc: Service) => {
    setEditingService(svc);
    setFormData({
      title: svc.title,
      description: svc.description,
      icon: svc.icon,
      technologies: svc.technologies.join(', '),
      published: svc.published,
      order: svc.order,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast({ title: 'Title is required', variant: 'destructive' }); return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      icon: formData.icon.trim() || 'Layers',
      technologies: formData.technologies.split(',').map((s) => s.trim()).filter(Boolean),
      published: formData.published,
      order: formData.order,
    };

    try {
      if (editingService) {
        await updateDoc(doc(db, 'services', editingService.id), payload);
        toast({ title: 'Service updated!' });
      } else {
        await addDoc(collection(db, 'services'), { ...payload, createdAt: serverTimestamp() });
        toast({ title: 'Service created!' });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchServices();
    } catch (err) {
      toast({ title: 'Error saving service', description: String(err), variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this service? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'services', id));
      toast({ title: 'Service deleted' });
      fetchServices();
    } catch (err) {
      toast({ title: 'Error deleting service', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Determine how many default services are still missing (for button label)
  const existingIds = new Set(services.map((s) => s.id));
  const missingSeedCount = DEFAULT_SERVICES.filter((s) => !existingIds.has(s.id)).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Services</h1>
          <p className="text-muted-foreground">Manage the services displayed on your portfolio.</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {/* Seed button — only shown when at least one default service is missing */}
          {missingSeedCount > 0 && (
            <Button
              variant="outline"
              onClick={handleSeedDefaults}
              disabled={seeding}
              title="Import the 6 original default services into Firestore"
            >
              {seeding
                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Seeding…</>
                : <><Download className="mr-2 h-4 w-4" />Seed Defaults ({missingSeedCount})</>
              }
            </Button>
          )}

          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="btn-glow"><Plus className="mr-2 h-4 w-4" />Add Service</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editingService ? 'Edit Service' : 'Add New Service'}</DialogTitle>
                <DialogDescription>
                  {editingService
                    ? 'Update the details for this service.'
                    : 'Add a new service to display on your portfolio.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="svc-title">Title <span className="text-destructive">*</span></Label>
                  <Input id="svc-title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Frontend Development" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="svc-desc">Description</Label>
                  <Textarea id="svc-desc" rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="A short description of this service…" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="svc-icon">Icon Name</Label>
                  <Input id="svc-icon" value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })} placeholder="Layers" />
                  <p className="text-xs text-muted-foreground">Lucide icon name: {ICON_HINT}</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="svc-tech">Technologies (comma-separated)</Label>
                  <Input id="svc-tech" value={formData.technologies} onChange={(e) => setFormData({ ...formData, technologies: e.target.value })} placeholder="React, TypeScript, Tailwind CSS" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="svc-order">Display Order</Label>
                    <Input id="svc-order" type="number" value={formData.order} onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} />
                  </div>
                  <div className="flex items-center gap-2 pt-7">
                    <Switch id="svc-pub" checked={formData.published} onCheckedChange={(v) => setFormData({ ...formData, published: v })} />
                    <Label htmlFor="svc-pub">Published</Label>
                  </div>
                </div>
                <Button type="submit" className="w-full">{editingService ? 'Update Service' : 'Create Service'}</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {services.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-12 text-center">
            <Layers className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No services yet.</p>
            <p className="text-sm text-muted-foreground">
              Click <strong>Seed Defaults</strong> above to import the 6 original services,
              or use <strong>Add Service</strong> to create your own.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {services.map((svc) => (
            <Card key={svc.id} className="bg-card border-border">
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-semibold text-foreground">{svc.title}</h3>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${svc.published ? 'bg-green-500/20 text-green-400' : 'bg-muted text-muted-foreground'}`}>
                      {svc.published ? 'Published' : 'Draft'}
                    </span>
                    <span className="text-xs text-muted-foreground">Order: {svc.order}</span>
                    {svc.id.startsWith('default-') && (
                      <span className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full">Default</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{svc.description}</p>
                  {svc.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {svc.technologies.map((t) => (
                        <span key={t} className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-full">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(svc)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(svc.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminServices;
