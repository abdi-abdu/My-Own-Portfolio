import { Code2, Palette, Lightbulb, Heart } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';

const highlights = [
  { icon: Code2,     label: 'Clean Code',     description: 'Writing maintainable, scalable solutions' },
  { icon: Palette,   label: 'UI/UX Design',   description: 'Creating intuitive user experiences' },
  { icon: Lightbulb, label: 'Problem Solver', description: 'Tackling complex challenges creatively' },
  { icon: Heart,     label: 'Passion',         description: 'Dedicated to continuous learning' },
];

const About = () => {
  const { profile } = useProfile();
  const { aboutBio1, aboutBio2, aboutBio3, skills } = profile;

  // Extract the first category's skills for the tag cloud, or flatten all
  const tagSkills = skills.length > 0
    ? [...new Set(skills.flatMap((c) => c.skills))].slice(0, 8)
    : ['React', 'Firebase', 'TypeScript', 'Node.js', 'Python', 'UI/UX'];

  return (
    <section id="about" className="py-24 relative">
      <div className="section-container">
        <div className="text-center mb-16">
          <p className="text-primary font-medium mb-2">Get to Know Me</p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">About Me</h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            {aboutBio1 && (
              <p className="text-lg text-muted-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: aboutBio1 }}
              />
            )}
            {aboutBio2 && (
              <p className="text-lg text-muted-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: aboutBio2 }}
              />
            )}
            {aboutBio3 && (
              <p className="text-lg text-muted-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: aboutBio3 }}
              />
            )}

            <div className="flex flex-wrap gap-3 pt-4">
              {tagSkills.map((tag) => (
                <span key={tag} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-full text-sm font-medium">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {highlights.map((item, index) => (
              <div
                key={item.label}
                className="p-6 bg-card border border-border rounded-xl card-glow"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <item.icon className="text-primary" size={24} />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2">{item.label}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
