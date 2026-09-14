import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Stethoscope, Users, ShieldCheck, ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar";
import Reveal from "../components/Reveal";
import SystemTabs from "../components/SystemTabs";
import VitalsCard from "../components/VitalsCard";
import FaqAccordion from "../components/FaqAccordion";
import WaveFooter from "../components/WaveFooter";
import ScrollHint from "../components/ScrollHint";
import ScrollProgress from "../components/ScrollProgress";
import StatsStrip from "../components/StatsStrip";
import Shell from "../components/Shell";

const registro = [
  {
    icon: Stethoscope,
    tag: "sinal precoce",
    title: "Diagnóstico precoce muda tudo",
    text: "Quanto antes um sinal é percebido e investigado com um profissional, maiores as chances de um tratamento bem-sucedido.",
  },
  {
    icon: Users,
    tag: "histórico familiar",
    title: "O que sua família já enfrentou importa",
    text: "Ter parentes próximos que já passaram por doenças genéticas aumenta a atenção necessária com exames preventivos.",
  },
  {
    icon: ShieldCheck,
    tag: "hábito diário",
    title: "Prevenção é rotina, não é evento único",
    text: "Sono, alimentação, atividade física e saúde emocional em dia reduzem fatores de risco.",
  },
];

function Home() {
  return (
    <div id="topo" className="min-h-screen w-full overflow-x-hidden bg-white">
      <Navbar />
      <ScrollHint />
      <ScrollProgress />

      <main>
        <motion.div
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <section className="bg-grid-blue relative overflow-hidden pb-40 pt-32 sm:pt-36">
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-linear-to-b from-transparent to-white" />

            <Shell className="relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
              <div>
                <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 font-mono text-xs text-blue-50 backdrop-blur-sm">
                  <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-white" />
                  Monitoramento em tempo real
                </span>

                <h1 className="animate-fade-up mt-6 text-6xl font-cursive-elegant font-light leading-[0.9] text-white [animation-delay:80ms] sm:text-7xl lg:text-8xl">
                  Cuidar da saúde é rotina,
                  não deveria ser emergência
                </h1>

                <p className="animate-fade-up mt-6 max-w-lg text-base leading-relaxed text-blue-50 [animation-delay:160ms] sm:text-lg">
                  O NexHealth nasceu para ajudar todos, pra lembrar que
                  prevenção salva vidas. Agenda, sintomas, corpo e mente em um
                  só lugar, com apoio de uma IA que orienta, nunca diagnostica.
                </p>

                <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-3 [animation-delay:240ms] sm:gap-4">
                  <Link
                    to="/agenda"
                    className="hover-heartbeat group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white"
                  >
                    Entrar no dashboard
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <a
                    href="#prevencao"
                    className="hover-heartbeat inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 font-semibold text-white hover:bg-white/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white"
                  >
                    Por que prevenção
                  </a>
                </div>
              </div>

              <div className="animate-fade-up mx-auto w-full max-w-xs [animation-delay:200ms] lg:mx-0 lg:ml-auto">
                <VitalsCard />
              </div>
            </Shell>
          </section>

          <section className="py-14 sm:py-16">
            <Shell>
              <Reveal>
                <StatsStrip />
              </Reveal>
            </Shell>
          </section>

          <section
            id="sistema"
            className="pb-20 pt-16 sm:pb-24 sm:pt-20 lg:pb-28"
          >
            <Shell>
              <Reveal className="mb-10 max-w-xl sm:mb-12">
                <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
                  Sistema NexHealth
                </p>
                <h2 className="font-display mt-3 text-2xl font-semibold text-slate-900 sm:text-3xl lg:text-4xl">
                  Nossas áreas no dashboard
                </h2>
              </Reveal>

              <Reveal delay={100}>
                <SystemTabs />
              </Reveal>
            </Shell>
          </section>

          <section
            id="prevencao"
            className="border-t border-blue-50 bg-blue-50/30 py-20 sm:py-24 lg:py-28"
          >
            <Shell>
              <Reveal className="mb-10 max-w-xl sm:mb-12">
                <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
                  Por que isso importa
                </p>
                <h2 className="font-display mt-3 text-2xl font-semibold text-slate-900 sm:text-3xl lg:text-4xl">
                  O que motiva o NexHealth?
                </h2>
              </Reveal>

              <div className="flex flex-col">
                {registro.map(({ icon: Icon, tag, title, text }, i) => (
                  <Reveal key={title} delay={i * 100}>
                    <article
                      className={`flex gap-4 border-t border-blue-100 py-7 sm:gap-5 ${
                        i === registro.length - 1 ? "border-b" : ""
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <Icon className="h-5 w-5" strokeWidth={2.2} />
                      </span>
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-wide text-blue-500">
                          {tag}
                        </span>
                        <h3 className="font-display mt-1 text-lg font-semibold text-slate-900">
                          {title}
                        </h3>
                        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600">
                          {text}
                        </p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>

              <Reveal>
                <p className="mt-8 max-w-xl text-xs text-slate-400">
                  As informações desta página têm caráter educativo e não
                  substituem orientação médica. Em caso de dúvida, procure
                  sempre um profissional de saúde.
                </p>
              </Reveal>
            </Shell>
          </section>

          <section className="py-20 sm:py-24 lg:py-28">
            <Shell>
              <Reveal className="mb-10 max-w-xl sm:mb-12">
                <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
                  Perguntas frequentes
                </p>
                <h2 className="font-display mt-3 text-2xl font-semibold text-slate-900 sm:text-3xl lg:text-4xl">
                  Antes de você entrar no sistema
                </h2>
              </Reveal>

              <Reveal delay={100}>
                <FaqAccordion />
              </Reveal>
            </Shell>
          </section>

          <Reveal>
            <Shell className="pb-20">
              <div className="rounded-2xl bg-blue-600 p-8 text-center sm:p-10">
                <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                  Comece a acompanhar sua saúde hoje
                </h2>
                <p className="mx-auto mt-3 max-w-sm text-blue-50">
                  Agenda, saúde física, saúde emocional e assistente de IA, tudo
                  pensado pra caber na sua rotina.
                </p>
                <Link
                  to="/agenda"
                  className="hover-heartbeat mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white"
                >
                  Acessar o sistema
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Shell>
          </Reveal>

          <WaveFooter />
        </motion.div>
      </main>
    </div>
  );
}

export default Home;
