import { Github, Linkedin, Instagram, Send, Mail, Phone, Twitter, Facebook, Youtube } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';

const Footer = () => {
  const { profile } = useProfile();
  const { fullName, title, social, email, phone } = profile;
  const currentYear = new Date().getFullYear();

  const socialIconMap = [
    { key: 'github',    href: social.github,    Icon: Github,    label: 'GitHub' },
    { key: 'linkedin',  href: social.linkedin,  Icon: Linkedin,  label: 'LinkedIn' },
    { key: 'instagram', href: social.instagram, Icon: Instagram, label: 'Instagram' },
    { key: 'telegram',  href: social.telegram,  Icon: Send,      label: 'Telegram' },
    { key: 'twitter',   href: social.twitter,   Icon: Twitter,   label: 'X / Twitter' },
    { key: 'facebook',  href: social.facebook,  Icon: Facebook,  label: 'Facebook' },
    { key: 'youtube',   href: social.youtube,   Icon: Youtube,   label: 'YouTube' },
  ].filter((s) => s.href && s.href.trim() !== '');

  return (
    <footer className="py-12 border-t border-border">
      <div className="section-container">
        <div className="grid md:grid-cols-3 gap-8 items-center">
          {/* Brand */}
          <div className="text-center md:text-left">
            <a href="#" className="font-display font-bold text-2xl text-foreground inline-block">
              {fullName}<span className="text-primary">.</span>
            </a>
            <p className="text-muted-foreground text-sm mt-2">{title}</p>
          </div>

          {/* Social Links — only shown when configured */}
          <div className="flex justify-center gap-3 flex-wrap">
            {socialIconMap.map(({ key, href, Icon, label }) => (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                aria-label={label}
              >
                <Icon size={18} />
              </a>
            ))}
            {email && (
              <a
                href={`mailto:${email}`}
                className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                aria-label="Email"
              >
                <Mail size={18} />
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                aria-label="Phone"
              >
                <Phone size={18} />
              </a>
            )}
          </div>

          {/* Copyright */}
          <div className="text-center md:text-right">
            <p className="text-muted-foreground text-sm">© {currentYear} {fullName}</p>
            <p className="text-muted-foreground text-xs mt-1">Honesty and Creativity</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
