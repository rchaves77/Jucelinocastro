import React, { useEffect, useState } from 'react';
import { REAL_TESTIMONIALS } from './data/testimonialsData';
import { PublicNavbar } from './components/PublicNavbar';
import { HeroSection } from './components/HeroSection';
import { ManipulativeTreatmentsSection } from './components/ManipulativeTreatmentsSection';
import { MethodSection } from './components/MethodSection';
import { ServicesSection } from './components/ServicesSection';
import { PathologiesIndexSection } from './components/PathologiesIndexSection';
import { TeamSection } from './components/TeamSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { InsuranceAndContactSection } from './components/InsuranceAndContactSection';
import { PublicFooter } from './components/PublicFooter';
import { WhatsAppFloatButton } from '../../components/common/WhatsAppFloatButton';
import { CONTACT } from '../../config/contact';

interface PublicLandingPageProps {
  onOpenLogin: () => void;
  onOpenValidationModal?: () => void;
}

const SPECIALTY_PAGES = [
  {
    href: '/tratamento-hernia-de-disco-rio-branco.html',
    label: 'Tratamento de Hérnia de Disco em Rio Branco',
    tag: 'Coluna & Ciático',
  },
  {
    href: '/quiropraxia-osteopatia-bosque-rio-branco.html',
    label: 'Quiropraxia e Osteopatia no Bosque',
    tag: 'Terapia Manual',
  },
  {
    href: '/pilates-clinico-rio-branco.html',
    label: 'Pilates Clínico em Rio Branco',
    tag: 'Controle & Core',
  },
  {
    href: '/rpg-liberacao-miofascial-rio-branco.html',
    label: 'RPG e Liberação Miofascial em Rio Branco',
    tag: 'Postura & Fáscia',
  },
  {
    href: '/fisioterapia-traumato-ortopedica-esportiva-rio-branco.html',
    label: 'Fisioterapia Traumato-Ortopédica e Esportiva',
    tag: 'Fraturas & Esporte',
  },
  {
    href: '/fisioterapia-neurologica-pos-avc-rio-branco.html',
    label: 'Fisioterapia Neurológica (Pós-AVC / AVE)',
    tag: 'Reabilitação Neuro',
  },
];

export const PublicLandingPage: React.FC<PublicLandingPageProps> = ({
  onOpenLogin,
  onOpenValidationModal,
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Barra de progresso de leitura */}
      <div className="fixed top-0 left-0 right-0 z-[70] h-[3px] bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <PublicNavbar
        onOpenLogin={onOpenLogin}
        whatsappUrl={CONTACT.whatsappUrl}
        onOpenValidationModal={onOpenValidationModal}
      />

      <main>
        <HeroSection whatsappUrl={CONTACT.whatsappUrl} />
        <ManipulativeTreatmentsSection whatsappUrl={CONTACT.whatsappUrl} />
        <MethodSection />
        <ServicesSection onSelectService={() => {}} whatsappUrl={CONTACT.whatsappUrl} />
        <PathologiesIndexSection onSelectService={() => {}} />
        <TeamSection />
        <TestimonialsSection testimonials={REAL_TESTIMONIALS} />
        <InsuranceAndContactSection whatsappUrl={CONTACT.whatsappUrl} />

        {/* Linkagem interna para SEO local (páginas estáticas em /public) */}
        <section
          aria-labelledby="especialidades-seo-heading"
          className="border-t border-slate-100 bg-slate-50 py-14"
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-rose-600 text-xs font-black uppercase tracking-[0.3em] block mb-2">
                  Guias por Especialidade
                </span>
                <h2
                  id="especialidades-seo-heading"
                  className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight"
                >
                  Páginas dedicadas em Rio Branco
                </h2>
              </div>
              <p className="text-sm text-slate-600 max-w-md">
                Conteúdo focado em cada quadro clínico para facilitar a busca orgânica e o
                atendimento direto.
              </p>
            </div>

            <nav aria-label="Páginas por especialidade" className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SPECIALTY_PAGES.map((page) => (
                <a
                  key={page.href}
                  href={page.href}
                  className="group rounded-3xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-lg"
                >
                  <span className="text-[11px] font-black uppercase tracking-widest text-rose-600 block mb-2">
                    {page.tag}
                  </span>
                  <span className="text-base font-bold text-slate-900 group-hover:text-rose-600 transition-colors block">
                    {page.label} →
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </section>
      </main>

      <PublicFooter onOpenLogin={onOpenLogin} whatsappUrl={CONTACT.whatsappUrl} />
      <WhatsAppFloatButton />
    </div>
  );
};
