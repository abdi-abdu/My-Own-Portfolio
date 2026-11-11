import { Timestamp } from 'firebase/firestore';

export interface Project {
  id: string;
  title: string;
  description: string;
  featuredImage: string;
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
  featured: boolean;
  createdAt: Timestamp;
  order: number;
}

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  slug: string;
  coverImage: string;
  published: boolean;
  publishedAt: Timestamp | null;
  tags: string[];
  createdAt: Timestamp;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: Timestamp;
  read: boolean;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;           // lucide icon name, e.g. "Layout"
  technologies: string[]; // optional related skills
  published: boolean;
  order: number;
  createdAt: Timestamp;
}

export interface Experience {
  id: string;
  position: string;
  organization: string;
  employmentType: string; // e.g. Full-time, Part-time, Freelance, Internship
  location: string;
  startDate: string;      // ISO date string "YYYY-MM"
  endDate: string;        // ISO date string "YYYY-MM" or "" for present
  isPresent: boolean;
  description: string;
  technologies: string[];
  published: boolean;
  order: number;
  createdAt: Timestamp;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  instagram: string;
  telegram: string;
  twitter: string;
  facebook: string;
  youtube: string;
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface SiteProfile {
  // Personal
  fullName: string;
  title: string;
  tagline: string;
  heroBio: string;
  aboutBio1: string;
  aboutBio2: string;
  aboutBio3: string;
  email: string;
  phone: string;
  location: string;
  profileImageUrl: string;

  // Skills
  skills: SkillCategory[];

  // Social links
  social: SocialLinks;

  // CV (preserved from existing)
  cvUrl: string;

  updatedAt?: Timestamp;
}

/** Fallback values — used while Firestore loads and when fields are missing */
export const DEFAULT_PROFILE: SiteProfile = {
  fullName: 'Abdulaziz Aman',
  title: 'Full-Stack Developer',
  tagline: '"Honesty and Creativity"',
  heroBio: 'Building exceptional digital experiences with modern technologies. Passionate about clean code, intuitive design, and solving complex problems.',
  aboutBio1: "I'm a passionate Full-Stack Developer with extensive experience in building modern web applications. My expertise spans across frontend frameworks like React and backend technologies including Firebase, Node.js, and Django.",
  aboutBio2: 'What drives me is the perfect blend of honesty and creativity. I believe in transparent communication with clients and creative problem-solving that pushes boundaries. Every project is an opportunity to create something meaningful and impactful.',
  aboutBio3: 'Beyond coding, I have a keen eye for UI/UX design and enjoy crafting interfaces that are not only functional but also visually compelling. I\'m also passionate about technical writing and content creation, helping bridge the gap between complex technology and user understanding.',
  email: 'abdulazizabdulmenan6695@gmail.com',
  phone: '+251 916 019 698',
  location: 'Addis Ababa, Ethiopia',
  profileImageUrl: '',
  skills: [
    { title: 'Frontend',   skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Tailwind CSS'] },
    { title: 'Backend',    skills: ['Firebase', 'Node.js', 'Express', 'Django', 'PHP'] },
    { title: 'Databases',  skills: ['Firestore', 'MySQL', 'MongoDB', 'PostgreSQL'] },
    { title: 'Languages',  skills: ['Python', 'Java', 'JavaScript', 'TypeScript', 'PHP'] },
    { title: 'Tools',      skills: ['Git', 'GitHub', 'Firebase', 'Linux', 'VS Code', 'Figma'] },
    { title: 'Other',      skills: ['UI/UX Design', 'Content Writing', 'Script Writing', 'API Design'] },
  ],
  social: {
    github: '',
    linkedin: '',
    instagram: '',
    telegram: '',
    twitter: '',
    facebook: '',
    youtube: '',
  },
  cvUrl: '',
};
