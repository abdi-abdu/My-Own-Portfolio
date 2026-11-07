import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Download, FileText, Loader2 } from 'lucide-react';
import { Button } from './ui/button';

const SETTINGS_DOC = 'siteSettings';

const Resume = () => {
  const [cvUrl, setCvUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC));
        if (!cancelled && snap.exists()) {
          setCvUrl(snap.data().cvUrl ?? '');
        }
      } catch (err) {
        console.error('Failed to load CV URL:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return (
    <section id="resume" className="py-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="section-container relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-20 h-20 bg-card border border-border rounded-2xl flex items-center justify-center mx-auto mb-6 card-glow">
            <FileText className="text-primary" size={36} />
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Download My Resume
          </h2>

          <p className="text-muted-foreground mb-8 leading-relaxed">
            Get a detailed overview of my experience, skills, and qualifications.
            Available in PDF format for your convenience.
          </p>

          {loading ? (
            <div className="flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : cvUrl ? (
            <Button variant="hero" size="xl" asChild>
              <a href={cvUrl} target="_blank" rel="noopener noreferrer" download="Abdulaziz_Aman_CV.pdf">
                <Download size={20} />
                Download CV
              </a>
            </Button>
          ) : (
            <Button variant="hero" size="xl" disabled>
              <Download size={20} />
              CV Coming Soon
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};

export default Resume;
