'use client';

import { motion, useScroll, useTransform, type MotionStyle } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import Magnet from './react-bits/Magnet';
import BlurText from './react-bits/BlurText';
import { aboutImages } from './motion-assets';
import PortfolioDetails from './portfolio-details';
import copy from './portfolio-copy.json';
import { projectScreenshots } from './project-screenshots';

const ReducedMotionContext = createContext(false);
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener('change', onChange);
  return () => preference.removeEventListener('change', onChange);
}

function readMotionPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function readServerMotionPreference() {
  return false;
}

const featuredProjects = copy.projects.slice(0, 3);

const nav = [
  ['About', '#about'],
  ['Services', '#services'],
  ['Projects', '#projects'],
  ['Contact', '#contact'],
];

const sectionPadding = 'px-5 sm:px-8 md:px-10';
const cardRadius = 'rounded-[40px] sm:rounded-[50px] md:rounded-[60px]';
const numberStyle = 'font-black leading-none text-[clamp(3rem,10vw,140px)]';

type FadeProps = {
  children: ReactNode;
  as?: 'nav' | 'h1' | 'h2' | 'li' | 'div';
  className?: string;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  onLoad?: boolean;
  initialOpacity?: number;
};

function FadeIn({ children, as = 'div', className, delay = 0, duration = 0.7, x = 0, y = 30, onLoad = false, initialOpacity = 0 }: FadeProps) {
  const Element = motion[as];
  const reduce = useContext(ReducedMotionContext);

  return (
    <Element
      className={className}
      initial={reduce ? false : { opacity: initialOpacity, x, y }}
      animate={reduce || onLoad ? { opacity: 1, x: 0, y: 0 } : undefined}
      whileInView={reduce || onLoad ? undefined : { opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={reduce ? { duration: 0 } : { delay, duration, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </Element>
  );
}

function ContactButton({ href = '#contact', children = 'Contact Me' }: { href?: string; children?: ReactNode }) {
  return (
    <a href={href} className="contact-button inline-flex items-center justify-center rounded-full px-8 py-3 text-xs font-medium tracking-widest whitespace-nowrap text-white uppercase transition-[filter] hover:brightness-125 sm:px-10 sm:py-3.5 sm:text-sm md:px-12 md:py-4 md:text-base">
      {children}
    </a>
  );
}

function HeroSection() {
  return (
    <section id="top" aria-label="Introduction" className="hero relative isolate flex min-h-[max(100svh,440px)] flex-col overflow-x-clip">
      <FadeIn as="nav" onLoad y={-20} className="relative z-30 grid grid-cols-4 px-2 pt-3 text-center text-xs font-medium tracking-wide uppercase sm:flex sm:justify-between sm:px-6 sm:pt-5 sm:text-sm md:px-10 md:text-lg lg:text-[1.4rem]">
        {nav.map(([label, href]) => (
          <a key={href} href={href} className="inline-flex min-h-11 items-center justify-center rounded-sm transition-opacity duration-200 hover:opacity-70">{label}</a>
        ))}
      </FadeIn>

      <div className="mt-5 w-full px-3 sm:mt-9 sm:px-6">
        <FadeIn as="h1" onLoad initialOpacity={1} y={14} className="hero-heading hero-title w-full text-center leading-none font-black tracking-tight whitespace-nowrap uppercase">
          Hi, I’m Victor
        </FadeIn>
      </div>

      <div className="pointer-events-none z-10 flex flex-1 items-center justify-center py-4">
        <FadeIn onLoad initialOpacity={1} delay={0.12} y={16} className="w-[min(70%,520px)]">
          <Magnet padding={150} magnetStrength={3} wrapperClassName="w-full">
            <img src="/artwork/victor-avatar-760.webp"
              srcSet="/artwork/victor-avatar-360.webp 360w, /artwork/victor-avatar-560.webp 560w, /artwork/victor-avatar-760.webp 760w"
              sizes="(max-width: 742px) 70vw, 520px"
              width={760} height={760} alt="Victor Patrick Ekpenyong in a charcoal hoodie and headphones" fetchPriority="high" decoding="async" className="block h-[clamp(150px,45svh,470px)] w-full object-contain" />
          </Magnet>
        </FadeIn>
      </div>

      <div className="relative z-20 flex flex-col items-start justify-between gap-4 px-5 pb-7 sm:flex-row sm:items-end sm:px-6 sm:pb-8 md:px-10 md:pb-10">
        <FadeIn onLoad delay={0.35} y={20}>
          <p className="mb-2 text-xs font-medium tracking-wide uppercase md:text-sm">{copy.hero[0]}</p>
          <p className="max-w-[34ch] text-[clamp(.875rem,1.3vw,1.25rem)] leading-snug font-light tracking-wide uppercase">
            {copy.hero[3]}
          </p>
        </FadeIn>
        <FadeIn onLoad delay={0.5} y={20} className="shrink-0"><ContactButton /></FadeIn>
      </div>
    </section>
  );
}

const projectPreviews = copy.projects.flatMap(({ name }) => {
  const preview = projectScreenshots[name]?.overview;
  return preview ? [preview] : [];
});
const previewRows = [projectPreviews, [...projectPreviews].reverse()];

function MarqueeSection() {
  const section = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const reduce = useContext(ReducedMotionContext);
  const [loadImages, setLoadImages] = useState(false);

  useEffect(() => {
    const firstRow = rows.current[0];
    if (!firstRow) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setLoadImages(true);
      observer.disconnect();
    }, { rootMargin: "32px 0px" });
    observer.observe(firstRow);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduce) return;
    const gallery = section.current;
    if (!gallery) return;
    let frame = 0;
    let inRange = false;
    const spans: number[] = [];

    function measure() {
      rows.current.forEach((row, index) => {
        const repeat = row?.children[previewRows[index].length] as HTMLElement | undefined;
        spans[index] = repeat?.offsetLeft ?? 0;
      });
      schedule();
    }

    function update() {
      frame = 0;
      if (!inRange || !gallery) return;
      const offset = (window.innerHeight - gallery.getBoundingClientRect().top) * 0.3 - 200;
      rows.current.forEach((row, index) => {
        const span = spans[index];
        if (!row || !span) return;
        const shift = index === 0 ? offset : -offset;
        const wrapped = shift - Math.round(shift / span) * span;
        row.style.transform = 'translate3d(' + (wrapped - span) + 'px, 0, 0)';
      });
    }
    function schedule() {
      if (inRange && !frame) frame = requestAnimationFrame(update);
    }
    const visibility = new IntersectionObserver(([entry]) => {
      inRange = entry.isIntersecting;
      if (inRange) schedule();
    }, { rootMargin: '160px 0px' });
    visibility.observe(gallery);
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      visibility.disconnect();
      rows.current.forEach((row) => { if (row) row.style.transform = ''; });
    };
  }, [reduce]);

  return (
    <section ref={section} aria-label="Project screenshot gallery" className="flex flex-col gap-3 overflow-hidden pt-14 pb-10 sm:pt-24 md:pt-32">
      {previewRows.map((images, rowIndex) => (
        <div key={rowIndex} ref={(node) => { rows.current[rowIndex] = node; }} className="relative flex w-max gap-3 will-change-transform" aria-hidden="true">
          {Array.from({ length: 3 }, () => images).flat().map((src, index) => (
            <img key={index} src={loadImages ? src : undefined} alt="" loading="lazy" decoding="async" width={420} height={270} className="aspect-[14/9] h-auto w-[clamp(220px,65vw,420px)] shrink-0 rounded-2xl bg-[#17191c] object-cover object-top" />
          ))}
        </div>
      ))}
    </section>
  );
}

function AnimatedText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useContext(ReducedMotionContext);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] });
  const characterCount = text.replaceAll(' ', '').length;
  let index = 0;

  return (
    <motion.p ref={ref} style={{ "--reveal-progress": scrollYProgress } as MotionStyle} className="max-w-[560px] text-[clamp(1rem,2vw,1.35rem)] leading-relaxed font-medium">
      <span className={reduce ? undefined : 'sr-only'}>{text}</span>
      {!reduce && <span aria-hidden="true">
        {text.split(' ').map((word, wordIndex) => (
          <span key={wordIndex}>
            {wordIndex > 0 && ' '}
            <span className="inline-block">
              {Array.from(word, (value) => {
                const start = index++ / characterCount;
                const rate = 0.8 / Math.min(0.12, 1 - start);
                return <span key={index} className="reveal-character" style={{ "--reveal-start": start, "--reveal-rate": rate } as CSSProperties}>{value}</span>;
              })}
            </span>
          </span>
        ))}
      </span>}
    </motion.p>
  );
}

function AboutSection() {
  const reduce = useContext(ReducedMotionContext);

  return (
    <section id="about" className={'relative isolate flex min-h-screen items-center justify-center overflow-hidden py-32 text-center sm:py-40 ' + sectionPadding}>
      {aboutImages.map(({ src, position, x, delay }) => (
        <div key={src} aria-hidden="true" className={'pointer-events-none absolute -z-10 opacity-40 sm:opacity-100 ' + position}>
          <FadeIn delay={delay} x={x} y={0} duration={0.9}>
            <img src={src} alt="" loading="lazy" decoding="async" className="block h-auto w-full" />
          </FadeIn>
        </div>
      ))}
      <div className="flex flex-col items-center gap-16 sm:gap-20 md:gap-24">
        <div className="flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
          <FadeIn as="h2" y={40} className="section-title hero-heading">About me</FadeIn>
          <div className="space-y-4">
            {reduce ? (
              <p className="font-medium">{copy.hero[1]}</p>
            ) : (
              <BlurText text={copy.hero[1]} delay={35} distance={8} className="justify-center font-medium" />
            )}
            <p className="text-sm text-[#aab6bf]">{copy.hero[2]}</p>
            {copy.about.map((paragraph) => <AnimatedText key={paragraph} text={paragraph} />)}
          </div>
        </div>
        <ContactButton />
      </div>
    </section>
  );
}

function ServicesSection() {
  return (
    <section id="services" className={'rounded-t-[40px] bg-white py-20 text-[#0c0c0c] sm:rounded-t-[50px] sm:py-24 md:rounded-t-[60px] md:py-32 ' + sectionPadding}>
      <FadeIn as="h2" y={40} className="section-title mb-16 sm:mb-20 md:mb-28">Services</FadeIn>
      <ol className="mx-auto max-w-5xl list-none">
        {copy.services.map(([name, description], index) => (
          <FadeIn as="li" key={name} delay={index * 0.1} className="grid grid-cols-[auto_1fr] items-center gap-6 border-t border-[#0c0c0c]/15 py-8 last:border-b sm:gap-12 sm:py-10 md:gap-20 md:py-12">
            <span aria-hidden="true" className={numberStyle + ' tabular-nums'}>{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h3 className="text-[clamp(1rem,2.2vw,2.1rem)] font-medium uppercase">{name}</h3>
              <p className="max-w-2xl text-[clamp(.85rem,1.6vw,1.25rem)] leading-relaxed font-light opacity-60">{description}</p>
            </div>
          </FadeIn>
        ))}
      </ol>
    </section>
  );
}

const stackStep = 28;

function ProjectCard({ project, index, stickyTop }: { project: typeof copy.projects[number]; index: number; stickyTop: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useContext(ReducedMotionContext);
  const top = stickyTop + index * stackStep;
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${top}px`, `start ${top - 220}px`] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1 - (featuredProjects.length - 1 - index) * 0.03]);

  const live = project.links.find(([label]) => label === 'Live site');
  const primary = live ?? project.links[0];
  const screenshots = projectScreenshots[project.name];
  return (
    <>
      <div ref={ref} aria-hidden="true" className="pointer-events-none h-0" />
      <motion.article
        style={{ '--sticky-top': top + 'px', scale: reduce ? 1 : scale } as CSSProperties}
        className={'project-card sticky origin-top border-2 border-[#d7e2ea] bg-[#0c0c0c] p-4 sm:p-6 md:p-8 ' + cardRadius}
      >
        <div className="project-card-header mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 sm:mb-6 md:gap-x-10">
          <span aria-hidden="true" className={numberStyle}>{String(index + 1).padStart(2, '0')}</span>
          <div className="mr-auto">
            <h3 className="text-[clamp(1.1rem,3vw,2.5rem)] leading-none font-medium uppercase">{project.name}</h3>
          </div>
          <a href={primary[1]} target="_blank" rel="noreferrer" aria-label={primary[0] + ' for ' + project.name} className="inline-flex items-center gap-2 rounded-full border-2 border-[#d7e2ea] px-4 py-2 text-xs font-medium tracking-widest uppercase transition-colors hover:bg-[#d7e2ea]/10 sm:px-10 sm:py-3.5 sm:text-base">
            {primary[0]} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        {screenshots && (
          <div className="grid grid-cols-[2fr_3fr] gap-2 sm:gap-3">
            <div className="grid min-w-0 gap-2 sm:gap-3">
              <img src={screenshots.overview} alt={project.name + " desktop overview"} loading="lazy" decoding="async"
                className={'project-image-top w-full bg-[#171b21] object-cover object-top ' + cardRadius} />
              <img src={screenshots.detail ?? screenshots.tall ?? screenshots.overview} alt={screenshots.detail || screenshots.tall ? project.name + " page detail" : ""} loading="lazy" decoding="async"
                className={'project-image-bottom w-full bg-[#171b21] object-cover object-bottom ' + cardRadius} />
            </div>
            <div className="relative min-w-0">
              <img src={screenshots.tall ?? screenshots.overview} alt={project.name + " tall viewport preview"} loading="lazy" decoding="async"
                className={'absolute inset-0 h-full w-full bg-[#171b21] object-cover object-top ' + cardRadius} />
            </div>
          </div>
        )}
        <div className="project-card-copy mt-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-1 sm:px-3">
          <p className="max-w-2xl text-sm font-light leading-relaxed text-[#aab6bf] sm:text-base">{project.description}</p>
          {project.links.filter((link) => link !== primary).map(([label, href]) => (
            <a key={href} href={href} className="inline-flex shrink-0 items-center gap-1 text-sm hover:underline">{label}<ArrowUpRight size={15} aria-hidden="true" /></a>
          ))}
        </div>
      </motion.article>
      <div aria-hidden="true" className="project-spacer" />
    </>
  );
}

function ProjectsSection() {
  const stack = useRef<HTMLDivElement>(null);
  const [stickyTop, setStickyTop] = useState(24);

  useEffect(() => {
    const container = stack.current;
    if (!container) return;
    const cards = [...container.querySelectorAll<HTMLElement>('.project-card')];
    function measure() {
      const viewport = document.documentElement.clientHeight;
      const tallest = Math.max(...cards.map((card) => card.offsetHeight));
      const preferredTop = viewport <= 760 ? 24 : window.innerWidth >= 768 ? 128 : 96;
      const stackDepth = (cards.length - 1) * stackStep;
      setStickyTop(Math.min(preferredTop, viewport - tallest - stackDepth - 16));
    }
    const observer = new ResizeObserver(measure);
    cards.forEach((card) => observer.observe(card));
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section id="projects" className={'relative z-10 -mt-10 rounded-t-[40px] bg-[#0c0c0c] pt-20 pb-16 sm:-mt-12 sm:rounded-t-[50px] sm:pt-24 md:-mt-14 md:rounded-t-[60px] md:pt-32 ' + sectionPadding}>
      <FadeIn as="h2" y={40} className="section-title hero-heading mb-16 sm:mb-20 md:mb-28">Projects</FadeIn>
      <div ref={stack} className="relative mx-auto max-w-[90rem]">
        {featuredProjects.map((project, index) => <ProjectCard key={project.name} project={project} index={index} stickyTop={stickyTop} />)}
      </div>
    </section>
  );
}

export default function Portfolio() {
  const reduce = useSyncExternalStore(subscribeToMotionPreference, readMotionPreference, readServerMotionPreference);

  return (
    <ReducedMotionContext.Provider value={reduce}>
      <main className="portfolio" id="root">
        <HeroSection />
        <MarqueeSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
        <PortfolioDetails />
      </main>
    </ReducedMotionContext.Provider>
  );
}
