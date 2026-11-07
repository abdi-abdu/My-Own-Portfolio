import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import ImageUpload from '@/components/admin/ImageUpload';
import { FileText, Save, ExternalLink, Loader2 } from 'lucide-react';

const SETTINGS_DOC = 'siteSettings';

const AdminResume = () => {
  const [cvUrl, setCvUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Load existing CV URL from Firestore settings document
  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC));
        if (snap.exists()) {
          setCvUrl(snap.data().cvUrl ?? '');
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(
        doc(db, 'settings', SETTINGS_DOC),
        { cvUrl, updatedAt: serverTimestamp() },
        { merge: true },
      );
      toast({ title: 'CV link saved!' });
    } catch (err) {
      toast({ title: 'Failed to save', description: String(err), variant: 'destructive' });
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
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Resume / CV</h1>
        <p className="text-muted-foreground">
          Upload your CV — the Download CV button on the public site will always serve the latest version.
        </p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            CV File
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ImageUpload
            value={cvUrl}
            onChange={setCvUrl}
            folder="resume"
            accept=".pdf,application/pdf"
            label="Click to upload CV (PDF)"
          />

          {cvUrl && (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <ExternalLink size={14} />
              Preview uploaded CV
            </a>
          )}

          <Button
            onClick={handleSave}
            disabled={saving || !cvUrl}
            className="w-full"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save CV Link
              </>
            )}
          </Button>

          {!cvUrl && (
            <p className="text-xs text-muted-foreground text-center">
              Upload a PDF above, then click Save. The Download CV button on your
              portfolio will show once a CV is saved.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminResume;
