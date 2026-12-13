import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import copy from './portfolio-copy.json';
import { projectScreenshots } from './project-screenshots';

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} className="inline-flex items-center gap-1 underline-offset-4 hover:underline">{children}<ArrowUpRight size={15} aria-hidden="true" /></a>;
}

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section id={id} className="grid gap-8 border-t border-current/20 py-14 md:grid-cols-[1fr_2fr] md:gap-16 md:py-20">
      <h2 className="text-4xl leading-none font-black tracking-tight uppercase md:text-5xl">{heading}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Links({ links }: { links: string[][] }) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {links.map(([label, href]) => <TextLink key={href} href={href}>{label}</TextLink>)}
    </div>
  );
}

function EntryList({ items }: { items: typeof copy.projects }) {
  return (
    <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
      {items.map(({ name, description, links }) => {
        const overview = projectScreenshots[name]?.overview;
        return (
          <article key={name} className="border-b border-[#d7e2ea]/20 pb-5">
            {overview && <img src={overview} alt={name + " desktop overview"} width={1280} height={800} loading="lazy" decoding="async" className="mb-4 aspect-[8/5] w-full rounded-2xl bg-[#171b21] object-cover object-top" />}
            <h3 className="text-xl font-medium">{name}</h3>
            {description && <p className="my-2 font-light">{description}</p>}
            <Links links={links} />
          </article>
        );
      })}
    </div>
  );
}

export default function PortfolioDetails() {
  return (
    <div className="mx-auto max-w-7xl px-6 md:px-10">
      <Section id="more-projects" heading="More projects"><EntryList items={copy.projects.slice(3)} /></Section>
      <Section id="products" heading="Products"><EntryList items={copy.products} /></Section>
        <Section id="stack" heading="Tech Stack">
          <dl className="grid gap-5 sm:grid-cols-2">
            {copy.stack.map(([name, value]) => <div key={name}><dt className="font-medium">{name}</dt><dd className="font-light">{value}</dd></div>)}
          </dl>
        </Section>
        <Section id="process" heading="How I Work">
          <ol className="space-y-5">
            {copy.process.map(([name, description]) => (
              <li key={name}><h3 className="text-xl font-medium">{name}</h3><p className="font-light">{description}</p></li>
            ))}
          </ol>
        </Section>
        <Section id="contact" heading="Contact">
          <p className="max-w-xl text-lg font-light">{copy.contact[0]}</p>
          <div className="mt-5"><Links links={copy.contactLinks.slice(0, 2)} /></div>
          <p className="mt-4 font-light">{copy.contact[3]}</p>
          <div className="mt-5 font-medium"><Links links={copy.heroLinks.slice(0, 1)} /></div>
          <div className="mt-5"><Links links={copy.contactLinks.slice(2)} /></div>
        </Section>
        <footer className="border-t border-[#d7e2ea]/20 py-7 text-sm">{copy.contact.at(-1)}</footer>
    </div>
  );
}
