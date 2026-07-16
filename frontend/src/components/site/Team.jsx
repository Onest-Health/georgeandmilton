import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { FadeUp } from './MaskReveal';
import { TEAM } from '../../lib/site-data';

function getInitials(name) {
  return name
    .replace(/\./g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

export default function Team() {
  return (
    <section id="team" data-testid="team-section" className="relative bg-ink-800 py-16 md:py-24">
      <div className="container-editorial">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
          <div>
            <FadeUp>
              <span className="eyebrow">02 — Our Core Team</span>
            </FadeUp>
            <FadeUp delay={0.1}>
              <h2 className="display-heading mt-6 text-white text-4xl sm:text-5xl lg:text-6xl max-w-3xl">
                Six advisors. One shared conviction.
              </h2>
            </FadeUp>
          </div>
          <FadeUp delay={0.2}>
            <p className="text-white/60 text-base leading-relaxed max-w-sm">
              Practitioners who have led people, culture and search across four continents — and are still
              obsessed with getting the work right.
            </p>
          </FadeUp>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 border border-white/10">
          {TEAM.map((member, i) => (
            <motion.article
              key={member.name}
              data-testid={`team-card-${i}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.06 }}
              className="group relative bg-ink-900 p-8 md:p-10 aspect-[4/5] flex flex-col justify-between overflow-hidden transition-colors duration-500 hover:bg-ink-700"
            >
              {/* Massive monogram */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 flex items-center justify-center display-heading text-white/5 group-hover:text-signal-500/30 transition-colors duration-700"
                style={{ fontSize: 'clamp(180px, 26vw, 320px)', letterSpacing: '-0.06em', lineHeight: 0.85 }}
              >
                {getInitials(member.name)}
              </span>

              {/* Corner marks */}
              <span className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-t border-l border-white/25 group-hover:border-signal-500 transition-colors duration-500" />
              <span className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-t border-r border-white/25 group-hover:border-signal-500 transition-colors duration-500" />
              <span className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b border-l border-white/25 group-hover:border-signal-500 transition-colors duration-500" />
              <span className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b border-r border-white/25 group-hover:border-signal-500 transition-colors duration-500" />

              <div className="relative flex items-start justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/45">
                  0{i + 1} / 0{TEAM.length}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-signal-500">
                  {member.tag}
                </span>
              </div>

              <div className="relative">
                <h3 className="display-heading text-2xl md:text-3xl text-white leading-tight">
                  {member.name}
                </h3>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-white/55 text-sm">{member.role}</p>
                  <ArrowUpRight className="h-4 w-4 text-white/30 transition-all duration-500 group-hover:text-signal-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
