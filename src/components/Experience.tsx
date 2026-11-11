import { useEffect, useState } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2, Briefcase, MapPin, Calendar } from 'lucide-react';
import type { Experience } from '@/types/portfolio';

const formatDate = (iso: string) => {
  if (!iso) return '';
  const [year, month] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(month, 10) - 1]} ${year}`;
};

const ExperienceSection = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        // Only fetch published entries; sort by order then start date descending
        const q = query(
          collection(db, 'experiences'),
          where('published', '==', true),
          orderBy('order', 'asc'),
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Experience));
        // secondary sort: most recent start date first
        docs.sort((a, b) => {
          if (a.order !== b.order) return a.order - b.order;
          return b.startDate.localeCompare(a.startDate);
        });
        setExperiences(docs);
      } catch (err) {
        console.error('Failed to load experiences:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  // Don't render the section at all if there are no published experiences
  if (!loading && experiences.length === 0) return null;

  return (
    <section id="experience" className="py-24 relative">
      <div className="section-container">
        <div className="text-center mb-16">
          <p className="text-primary font-medium mb-2">My Journey</p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">Experience</h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            Professional experience and organizations I've worked with.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {/* Vertical timeline */}
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-6 top-0 bottom-0 w-px bg-border" aria-hidden="true" />

              <div className="space-y-8">
                {experiences.map((exp, idx) => (
                  <div key={exp.id} className="relative flex gap-6 pl-0">
                    {/* Timeline dot */}
                    <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
                      <Briefcase className="text-primary" size={18} />
                    </div>

                    {/* Card */}
                    <div className={`flex-1 pb-2 ${idx < experiences.length - 1 ? 'mb-2' : ''}`}>
                      <div className="p-5 bg-card border border-border rounded-xl card-glow">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 mb-3">
                          <div>
                            <h3 className="font-display font-bold text-lg text-foreground leading-tight">
                              {exp.position}
                            </h3>
                            <p className="text-primary font-medium">{exp.organization}</p>
                          </div>
                          {exp.isPresent && (
                            <span className="self-start px-2 py-0.5 bg-primary/15 text-primary text-xs rounded-full font-medium whitespace-nowrap">
                              Present
                            </span>
                          )}
                        </div>

                        {/* Meta row */}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-3">
                          {exp.employmentType && (
                            <span className="flex items-center gap-1">
                              <Briefcase size={12} className="text-primary/70" />
                              {exp.employmentType}
                            </span>
                          )}
                          {exp.location && (
                            <span className="flex items-center gap-1">
                              <MapPin size={12} className="text-primary/70" />
                              {exp.location}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar size={12} className="text-primary/70" />
                            {formatDate(exp.startDate)}
                            {' — '}
                            {exp.isPresent ? 'Present' : formatDate(exp.endDate)}
                          </span>
                        </div>

                        {/* Description */}
                        {exp.description && (
                          <p className="text-sm text-muted-foreground leading-relaxed mb-3 whitespace-pre-line">
                            {exp.description}
                          </p>
                        )}

                        {/* Technology tags */}
                        {exp.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {exp.technologies.map((t) => (
                              <span
                                key={t}
                                className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-md font-medium"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ExperienceSection;
