import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  Loader2,
  Layout,
  Database,
  Layers,
  Palette,
  Plug,
  FileText,
  Code,
  Globe,
  Shield,
  Zap,
  Cpu,
  Server,
} from 'lucide-react';
import type { Service } from '@/types/portfolio';

/**
 * Curated icon map — only these names are bundled.
 * Add new entries here (and to the admin ICON_HINT) when supporting
 * additional icon names. Keeps tree-shaking effective.
 */
const ICON_MAP: Record<string, React.ElementType> = {
  Layout,
  Database,
  Layers,
  Palette,
  Plug,
  FileText,
  Code,
  Globe,
  Shield,
  Zap,
  Cpu,
  Server,
};

/** Resolve a stored icon name to a component, falling back to Layers. */
const getIcon = (name: string): React.ElementType => ICON_MAP[name] ?? Layers;

// Static fallback services — shown while Firestore loads or when the
// collection is empty.
const FALLBACK_SERVICES: Omit<Service, 'id' | 'createdAt'>[] = [
  { title: 'Frontend Development',   description: 'Building responsive, performant, and accessible web interfaces using React and modern CSS frameworks.', icon: 'Layout',   technologies: [], published: true, order: 0 },
  { title: 'Firebase Backend',       description: 'Complete Firebase integration including Authentication, Firestore, Cloud Functions, and Hosting.',           icon: 'Database', technologies: [], published: true, order: 1 },
  { title: 'Full-Stack Applications', description: 'End-to-end development from database design to deployment, delivering complete web solutions.',           icon: 'Layers',   technologies: [], published: true, order: 2 },
  { title: 'UI/UX Design',           description: 'Creating intuitive and visually appealing interfaces with focus on user experience and accessibility.',    icon: 'Palette',  technologies: [], published: true, order: 3 },
  { title: 'API Integration',        description: 'Seamless integration with third-party APIs, payment gateways, and external services.',                    icon: 'Plug',     technologies: [], published: true, order: 4 },
  { title: 'Technical Writing',      description: 'Clear documentation, tutorials, and content that makes complex technology understandable.',               icon: 'FileText', technologies: [], published: true, order: 5 },
];

const Services = () => {
  const [services, setServices] = useState<(Omit<Service, 'id' | 'createdAt'> & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const q = query(
          collection(db, 'services'),
          where('published', '==', true),
          orderBy('order', 'asc'),
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Service));
        setServices(docs.length > 0 ? docs : FALLBACK_SERVICES.map((s, i) => ({ ...s, id: `fallback-${i}` })));
      } catch {
        if (!cancelled) setServices(FALLBACK_SERVICES.map((s, i) => ({ ...s, id: `fallback-${i}` })));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return (
    <section id="services" className="py-24 bg-card/50 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />

      <div className="section-container relative z-10">
        <div className="text-center mb-16">
          <p className="text-primary font-medium mb-2">What I Offer</p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">Services</h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            Professional services tailored to bring your digital vision to life.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((svc) => {
              const Icon = getIcon(svc.icon);
              return (
                <div key={svc.id} className="group p-6 bg-card border border-border rounded-xl card-glow">
                  <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                    <Icon className="text-primary" size={28} />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-3 group-hover:text-primary transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-3">{svc.description}</p>
                  {svc.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-auto">
                      {svc.technologies.map((t) => (
                        <span key={t} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-md font-medium">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default Services;
