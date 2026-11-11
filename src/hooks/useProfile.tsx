import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { type SiteProfile, DEFAULT_PROFILE } from '@/types/portfolio';

interface ProfileContextType {
  profile: SiteProfile;
  loading: boolean;
}

const ProfileContext = createContext<ProfileContextType>({
  profile: DEFAULT_PROFILE,
  loading: true,
});

const SETTINGS_DOC = 'siteSettings';

/**
 * Provides live profile data from Firestore to all public components.
 * Uses onSnapshot so changes in the admin panel reflect immediately without
 * a page reload.
 */
export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', SETTINGS_DOC),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          // Deep-merge with defaults so missing fields never crash components
          setProfile({
            ...DEFAULT_PROFILE,
            ...data,
            social: { ...DEFAULT_PROFILE.social, ...(data.social ?? {}) },
            skills: Array.isArray(data.skills) && data.skills.length > 0
              ? data.skills
              : DEFAULT_PROFILE.skills,
          } as SiteProfile);
        }
        setLoading(false);
      },
      (error) => {
        console.error('useProfile: Firestore read error — using defaults', error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  return (
    <ProfileContext.Provider value={{ profile, loading }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
