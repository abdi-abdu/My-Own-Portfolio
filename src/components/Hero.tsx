import { ArrowDown, Github, Linkedin, Mail, Instagram, Send, Twitter, Facebook, Youtube } from 'lucide-react';
import { Button } from './ui/button';
import { useProfile } from '@/hooks/useProfile';
import profileImageFallback from '@/assets/profile.jpg';

const Hero = () => {
  const { profile } = useProfile();
  const { fullName, title, tagline, heroBio, social, email, profileImageUrl } = profile;

  // Split the name for the gradient effect on the last word
  const nameParts = fullName.trim().split(' ');
  const firstName = nameParts.slice(0, -1).join(' ');
  const lastName = nameParts[nameParts.length - 1];

  const socialIconMap = [
    { key: 'github',    href: social.github,    Icon: Github,    label: 'GitHub' },
    { key: 'linkedin',  href: social.linkedin,  Icon: Linkedin,  label: 'LinkedIn' },
    { key: 'instagram', href: social.instagram, Icon: Instagram, label: 'Instagram' },
    { key: 'telegram',  href: social.telegram,  Icon: Send,      label: 'Telegram' },
    { key: 'twitter',   href: social.twitter,   Icon: Twitter,   label: 'X / Twitter' },
    { key: 'facebook',  href: social.facebook,  Icon: Facebook,  label: 'Facebook' },
    { key: 'youtube',   href: social.youtube,   Icon: Youtube,   label: 'YouTube' },
  ].filter((s) => s.href && s.href.trim() !== '');

  const displayImage = profileImageUrl || profileImageFallback;

  return (
    <section className="min-h-screen flex items-center justify-center pt-16 relative overflow-hidden">
      {/* Background gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-glow animation-delay-500" />

      <div className="section-container relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 text-center lg:text-left">
            <p className="text-primary font-medium mb-4 animate-fade-up opacity-0" style={{ animationDelay: '100ms', animationFillMode: 'forwards' }}>
              {title}
            </p>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground mb-4 animate-fade-up opacity-0" style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}>
              {firstName && <>{firstName}<br /></>}
              <span className="text-gradient">{lastName}</span>
            </h1>

            <p className="text-xl text-muted-foreground mb-6 font-medium animate-fade-up opacity-0" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
              {tagline}
            </p>

            <p className="text-muted-foreground max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed animate-fade-up opacity-0" style={{ animationDelay: '400ms', animationFillMode: 'forwards' }}>
              {heroBio}
            </p>

            <div className="flex flex-wrap gap-4 justify-center lg:justify-start mb-8 animate-fade-up opacity-0" style={{ animationDelay: '500ms', animationFillMode: 'forwards' }}>
              <Button variant="hero" size="lg" asChild>
                <a href="#contact">Get in Touch</a>
              </Button>
              <Button variant="hero-outline" size="lg" asChild>
                <a href="#projects">View Projects</a>
              </Button>
            </div>

            <div className="flex gap-4 justify-center lg:justify-start animate-fade-up opacity-0" style={{ animationDelay: '600ms', animationFillMode: 'forwards' }}>
              {/* Show configured social links */}
              {socialIconMap.map(({ key, href, Icon, label }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors p-2"
                  aria-label={label}
                >
                  <Icon size={22} />
                </a>
              ))}
              {/* Always show email */}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="text-muted-foreground hover:text-primary transition-colors p-2"
                  aria-label="Email"
                >
                  <Mail size={22} />
                </a>
              )}
            </div>
          </div>

          <div className="order-1 lg:order-2 flex justify-center animate-fade-up opacity-0" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
            <div className="relative">
              <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-primary/30 to-primary/5 flex items-center justify-center">
                <div className="w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-card border border-border overflow-hidden">
                  <img
                    src={displayImage}
                    alt={fullName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = profileImageFallback;
                    }}
                  />
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />
              <div className="absolute -top-4 -left-4 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce hidden lg:block">
          <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
            <ArrowDown size={24} />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
