import React, { useEffect } from 'react';
import { ArrowLeft, CheckCircle2, MessageCircle } from 'lucide-react';
import { PublicNavbar } from './components/PublicNavbar';
import { PublicFooter } from './components/PublicFooter';
import { WhatsAppFloatButton } from '../../components/common/WhatsAppFloatButton';
import { buildWhatsAppLink } from '../../config/contact';

export interface SpecialtyData {
  slug: string;
  shortLabel: string;
  eyebrow: string;
  titlePrefix: string;
  titleItalic: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  whatsappMsg: string;
  cards: Array<{ tag: string; title: string; desc: string }>;
  faqs: Array<{ q: string; a: string }>;
}

export const SPECIALTIES_DATA: Record<string, SpecialtyData> = {
  'tratamento-hernia-de-disco-rio-branco': {
    slug: 'tratamento-hernia-de-disco-rio-branco',
    shortLabel: 'Hérnia de Disco',
    eyebrow: 'Precisão Biomecânica • Rio Branco, AC',
    titlePrefix: 'Tratamento de Hérnia de Disco ',
    titleItalic: 'em Rio Branco',
    metaTitle: 'Tratamento de Hérnia de Disco em Rio Branco | Método CSD',
    metaDescription:
      'Tratamento conservador de hérnia de disco lombar, cervical e dor ciática em Rio Branco (AC) com o Método CSD do Dr. Jucelino Castro.',
    lead: 'Dor na lombar que irradia para a perna, formigamento ou travamento da coluna? O Método CSD atua com diagnóstico mecânico de precisão e tratamento 100% conservador para devolver mobilidade com segurança.',
    whatsappMsg: 'Olá! Gostaria de agendar uma avaliação para hérnia de disco em Rio Branco.',
    cards: [
      {
        tag: 'Etapa 01',
        title: 'Diagnóstico mecânico',
        desc: 'Testes clínicos específicos e correlação com exames de imagem quando o paciente já possui ressonância.',
      },
      {
        tag: 'Etapa 02',
        title: 'Alívio e descompressão',
        desc: 'Combinação criteriosa de terapia manual, recursos analgésicos e exercícios de preferência direcional.',
      },
      {
        tag: 'Etapa 03',
        title: 'Estabilidade e alta',
        desc: 'Fortalecimento específico e educação postural para reduzir recidivas no trabalho e no dia a dia.',
      },
    ],
    faqs: [
      {
        q: 'Hérnia de disco sempre precisa de cirurgia?',
        a: 'Na maioria dos casos, o tratamento conservador com fisioterapia bem conduzida é a primeira escolha para controlar a dor e recuperar a função.',
      },
      {
        q: 'Preciso levar ressonância magnética na primeira consulta?',
        a: 'Se você já tiver o exame, leve. Caso ainda não tenha, a avaliação clínica já permite iniciar a conduta com segurança.',
      },
    ],
  },
  'quiropraxia-osteopatia-bosque-rio-branco': {
    slug: 'quiropraxia-osteopatia-bosque-rio-branco',
    shortLabel: 'Quiropraxia e Osteopatia',
    eyebrow: 'Terapia Manual • Bairro Bosque',
    titlePrefix: 'Quiropraxia e Osteopatia ',
    titleItalic: 'no Bosque',
    metaTitle: 'Quiropraxia e Osteopatia no Bosque, Rio Branco | Método CSD',
    metaDescription:
      'Quiropraxia clínica e osteopatia no bairro Bosque em Rio Branco (AC). Alívio de travamentos, dor cervical, torácica e lombar.',
    lead: 'Ajustes articulares precisos e terapia manual integrativa para destravar a coluna, restaurar a mobilidade e aliviar dores musculoesqueléticas sem procedimentos invasivos.',
    whatsappMsg: 'Olá! Gostaria de agendar uma avaliação de quiropraxia/osteopatia em Rio Branco.',
    cards: [
      {
        tag: 'Indicação',
        title: 'Travamentos e rigidez',
        desc: 'Alívio seguro para bloqueios articulares na cervical, torácica e lombar com avaliação prévia criteriosa.',
      },
      {
        tag: 'Técnica',
        title: 'Ajuste de precisão',
        desc: 'Manipulações e mobilizações adaptadas ao perfil de cada paciente, sem manobras genéricas.',
      },
      {
        tag: 'Resultado',
        title: 'Mobilidade duradoura',
        desc: 'Integração com orientações de movimento para manter o ganho obtido em consultório.',
      },
    ],
    faqs: [
      {
        q: 'O ajuste quiroprático dói?',
        a: 'Não. As manobras são rápidas, controladas e escolhidas conforme a tolerância e o quadro clínico do paciente.',
      },
    ],
  },
  'pilates-clinico-rio-branco': {
    slug: 'pilates-clinico-rio-branco',
    shortLabel: 'Pilates Clínico',
    eyebrow: 'Controle Motor & Core • Rio Branco, AC',
    titlePrefix: 'Pilates Clínico ',
    titleItalic: 'em Rio Branco',
    metaTitle: 'Pilates Clínico em Rio Branco | Jucelino Castro Fisioterapia',
    metaDescription:
      'Pilates clínico individualizado com fisioterapeuta em Rio Branco (AC). Fortalecimento do core, estabilidade da coluna e prevenção de lesões.',
    lead: 'Exercícios terapêuticos supervisionados por fisioterapeuta, voltados para estabilização da coluna, ganho de força funcional e retorno seguro às atividades diárias.',
    whatsappMsg: 'Olá! Gostaria de saber mais sobre o Pilates Clínico em Rio Branco.',
    cards: [
      {
        tag: 'Foco',
        title: 'Estabilização da coluna',
        desc: 'Fortalecimento profundo de abdômen, quadril e musculatura paravertebral para proteger os discos.',
      },
      {
        tag: 'Segurança',
        title: 'Acompanhamento clínico',
        desc: 'Carga, amplitude e progressão ajustadas à sua condição ortopédica ou pós-reabilitação.',
      },
      {
        tag: 'Rotina',
        title: 'Prevenção de crises',
        desc: 'Condicionamento contínuo para quem já tratou hérnia de disco ou dor crônica e quer evitar recaídas.',
      },
    ],
    faqs: [
      {
        q: 'Quem tem hérnia de disco pode fazer Pilates Clínico?',
        a: 'Sim. Quando prescrito e supervisionado por fisioterapeuta, é um dos melhores recursos para estabilizar a coluna.',
      },
    ],
  },
  'rpg-liberacao-miofascial-rio-branco': {
    slug: 'rpg-liberacao-miofascial-rio-branco',
    shortLabel: 'RPG e Miofascial',
    eyebrow: 'Postura & Cadeias Musculares',
    titlePrefix: 'RPG e Liberação Miofascial ',
    titleItalic: 'em Rio Branco',
    metaTitle: 'RPG e Liberação Miofascial em Rio Branco | Método CSD',
    metaDescription:
      'RPG (Reeducação Postural Global) e liberação miofascial em Rio Branco (AC). Correção postural, alívio de tensões e mobilidade.',
    lead: 'Reeducação Postural Global e liberação miofascial para aliviar tensões profundas, corrigir compensações da coluna e devolver amplitude aos movimentos.',
    whatsappMsg: 'Olá! Gostaria de agendar RPG ou liberação miofascial em Rio Branco.',
    cards: [
      {
        tag: 'Postura',
        title: 'RPG (Reeducação Postural Global)',
        desc: 'Trabalho postural progressivo para escoliose, hipercifose, hiperlordose e dor recorrente na coluna.',
      },
      {
        tag: 'Tecidos Moles',
        title: 'Liberação Miofascial',
        desc: 'Soltura de pontos-gatilho e restrições fasciais que limitam ombros, cervical, lombar e quadril.',
      },
      {
        tag: 'Ergonomia',
        title: 'Integração no dia a dia',
        desc: 'Orientações ergonômicas e respiratórias para sustentar o alinhamento fora do consultório.',
      },
    ],
    faqs: [
      {
        q: 'RPG serve apenas para crianças e adolescentes?',
        a: 'Não. Adultos com dores posturais, sobrecarga no trabalho ou desvios de coluna se beneficiam muito do método.',
      },
    ],
  },
  'fisioterapia-traumato-ortopedica-esportiva-rio-branco': {
    slug: 'fisioterapia-traumato-ortopedica-esportiva-rio-branco',
    shortLabel: 'Traumato-Ortopédica',
    eyebrow: 'Trauma, Ortopedia & Esporte',
    titlePrefix: 'Fisioterapia Traumato-Ortopédica e Esportiva ',
    titleItalic: 'em Rio Branco',
    metaTitle: 'Fisioterapia Traumato-Ortopédica e Esportiva em Rio Branco | Método CSD',
    metaDescription:
      'Fisioterapia traumato-ortopédica e esportiva em Rio Branco (AC). Reabilitação de fraturas, entorses, lesões ligamentares e pós-operatório.',
    lead: 'Reabilitação estruturada para fraturas, entorses, lesões ligamentares, tendinites e pós-operatório ortopédico, com progressão segura até o retorno às atividades físicas.',
    whatsappMsg: 'Olá! Gostaria de agendar fisioterapia traumato-ortopédica ou esportiva em Rio Branco.',
    cards: [
      {
        tag: 'Ortopedia',
        title: 'Pós-operatório e fraturas',
        desc: 'Controle de edema, ganho de amplitude articular e recuperação funcional após imobilizações ou cirurgias.',
      },
      {
        tag: 'Esporte',
        title: 'Lesões esportivas',
        desc: 'Reabilitação de estiramentos musculares, entorses de tornozelo e joelho, com testes de prontidão.',
      },
      {
        tag: 'Performance',
        title: 'Força e prevenção',
        desc: 'Reequilíbrio biomecânico para reduzir o risco de novas lesões em treinos e rotinas de alto impacto.',
      },
    ],
    faqs: [
      {
        q: 'Quando iniciar a fisioterapia após uma cirurgia ortopédica?',
        a: 'Assim que o cirurgião liberar. O início precoce e bem dosado acelera a recuperação da mobilidade.',
      },
    ],
  },
  'fisioterapia-neurologica-pos-avc-rio-branco': {
    slug: 'fisioterapia-neurologica-pos-avc-rio-branco',
    shortLabel: 'Neurológica (Pós-AVC)',
    eyebrow: 'Reabilitação Neurofuncional',
    titlePrefix: 'Fisioterapia Neurológica (Pós-AVC / AVE) ',
    titleItalic: 'em Rio Branco',
    metaTitle: 'Fisioterapia Neurológica Pós-AVC / AVE em Rio Branco | Método CSD',
    metaDescription:
      'Fisioterapia neurológica pós-AVC e AVE em Rio Branco (AC). Reabilitação motora, equilíbrio, marcha, coordenação e autonomia funcional.',
    lead: 'Condutas direcionadas à neuroplasticidade, controle de tônus, equilíbrio e marcha para ampliar a independência e a segurança do paciente e da família após AVC ou AVE.',
    whatsappMsg: 'Olá! Gostaria de informações sobre fisioterapia neurológica pós-AVC em Rio Branco.',
    cards: [
      {
        tag: 'Mobilidade',
        title: 'Marcha e equilíbrio',
        desc: 'Treino de transferência de peso, estabilidade postural e prevenção de quedas em ambientes reais.',
      },
      {
        tag: 'Controle Motor',
        title: 'Coordenação e tônus',
        desc: 'Estímulos motores graduais para lidar com espasticidade, fraqueza hemilateral e fadiga.',
      },
      {
        tag: 'Suporte',
        title: 'Apoio à família',
        desc: 'Orientações práticas de posicionamento e rotina para sustentar os ganhos entre as sessões.',
      },
    ],
    faqs: [
      {
        q: 'Mesmo meses após o AVC ainda há melhora com fisioterapia?',
        a: 'Sim. A neuroplasticidade continua ativa, e o treino funcional consistente ajuda a ganhar autonomia e segurança.',
      },
    ],
  },
};

export const SPECIALTY_SLUGS = Object.keys(SPECIALTIES_DATA);

interface SpecialtyPageProps {
  slug: string;
  onOpenLogin: () => void;
  onOpenValidationModal: () => void;
  onNavigateHome: () => void;
  onNavigateSpecialty: (slug: string) => void;
}

export const SpecialtyPage: React.FC<SpecialtyPageProps> = ({
  slug,
  onOpenLogin,
  onOpenValidationModal,
  onNavigateHome,
  onNavigateSpecialty,
}) => {
  const data = SPECIALTIES_DATA[slug] || SPECIALTIES_DATA['tratamento-hernia-de-disco-rio-branco'];
  const whatsappUrl = buildWhatsAppLink(data.whatsappMsg);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.title = data.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', data.metaDescription);
  }, [data]);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <PublicNavbar
        onOpenLogin={onOpenLogin}
        whatsappUrl={whatsappUrl}
        onOpenValidationModal={onOpenValidationModal}
      />

      <main className="pt-24">
        {/* Barra rápida para ir e voltar entre especialidades ou voltar à Home */}
        <div className="bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto">
            <button
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-white transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Início
            </button>
            <span className="text-slate-300">|</span>
            {SPECIALTY_SLUGS.map((key) => {
              const item = SPECIALTIES_DATA[key];
              const isActive = key === data.slug;
              return (
                <button
                  key={key}
                  onClick={() => onNavigateSpecialty(key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hero */}
        <section className="py-16 md:py-20 border-b border-slate-100 bg-gradient-to-b from-slate-50/70 to-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="inline-flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.28em] text-red-600 mb-5">
              <span className="w-8 h-0.5 bg-red-600" />
              {data.eyebrow}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-slate-900 leading-[1.02] max-w-4xl mb-6">
              {data.titlePrefix}
              <em className="font-serif italic font-bold text-red-600">{data.titleItalic}</em>
            </h1>

            <p className="text-lg text-slate-600 max-w-2xl leading-relaxed mb-8">
              {data.lead}
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-4 rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all"
              >
                <MessageCircle className="h-4 w-4" />
                Agendar Avaliação no WhatsApp
              </a>

              <button
                onClick={onNavigateHome}
                className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-400 text-slate-800 px-6 py-4 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                Ver página inicial
              </button>
            </div>
          </div>
        </section>

        {/* Cards */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.cards.map((card) => (
                <article
                  key={card.title}
                  className="bg-white border border-slate-200 rounded-[28px] p-7 hover:shadow-lg transition-shadow"
                >
                  <span className="inline-block text-[10px] font-black uppercase tracking-[0.2em] text-red-600 mb-3">
                    {card.tag}
                  </span>
                  <h2 className="text-xl font-black tracking-tight text-slate-900 mb-2">
                    {card.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="pb-20">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 mb-6">
              Perguntas frequentes
            </h2>
            <div className="space-y-3 max-w-3xl">
              {data.faqs.map((faq) => (
                <details
                  key={faq.q}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-5"
                >
                  <summary className="font-bold text-slate-900 cursor-pointer flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-red-600 shrink-0" />
                    {faq.q}
                  </summary>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed pl-6">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter onOpenLogin={onOpenLogin} whatsappUrl={whatsappUrl} />
      <WhatsAppFloatButton />
    </div>
  );
};
