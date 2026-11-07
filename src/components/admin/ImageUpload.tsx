import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, X, Loader2 } from 'lucide-react';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  /** Accept any file type — set to e.g. 'application/pdf' for CV uploads */
  accept?: string;
  label?: string;
}

const IMAGEKIT_URL_ENDPOINT = import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT;
const IMAGEKIT_PUBLIC_KEY = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY;

/**
 * Uploads a file to ImageKit using the server-side auth endpoint at
 * /api/imagekit-auth (which holds the private key securely).
 */
const uploadToImageKit = async (
  file: File,
  folder: string,
): Promise<string> => {
  // 1. Get auth signature from our Vercel serverless function
  const authRes = await fetch('/api/imagekit-auth');
  if (!authRes.ok) throw new Error('Failed to get upload auth token');
  const { token, expire, signature } = await authRes.json();

  // 2. Build the multipart upload request
  const form = new FormData();
  form.append('file', file);
  form.append('fileName', `${Date.now()}_${file.name}`);
  form.append('folder', folder);
  form.append('publicKey', IMAGEKIT_PUBLIC_KEY);
  form.append('signature', signature);
  form.append('expire', String(expire));
  form.append('token', token);

  // 3. POST directly to ImageKit upload API
  const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: form,
  });

  if (!uploadRes.ok) {
    const err = await uploadRes.json().catch(() => ({}));
    throw new Error(err.message ?? 'ImageKit upload failed');
  }

  const data = await uploadRes.json();
  return data.url as string;
};

const ImageUpload = ({
  value,
  onChange,
  folder = 'portfolio',
  accept = 'image/*',
  label = 'Click to upload image',
}: ImageUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError('');

    try {
      const url = await uploadToImageKit(file, folder);
      onChange(url);
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      // Reset input so the same file can be re-selected after removal
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    onChange('');
    setError('');
  };

  const isPdf = value.toLowerCase().includes('.pdf') ||
    (value && !value.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i));

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleUpload}
        className="hidden"
      />

      {value ? (
        <div className="relative w-full rounded-lg overflow-hidden border border-border">
          {isPdf ? (
            <div className="flex items-center gap-3 p-4 bg-card">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Upload className="text-primary" size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">File uploaded</p>
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline truncate block"
                >
                  {value}
                </a>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="flex-shrink-0 text-destructive hover:text-destructive"
                onClick={handleRemove}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="aspect-video">
              <img
                src={value}
                alt="Uploaded"
                className="w-full h-full object-cover"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2"
                onClick={handleRemove}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="w-full rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground py-8"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8" />
              <span>{label}</span>
            </>
          )}
        </button>
      )}

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
};

export default ImageUpload;
