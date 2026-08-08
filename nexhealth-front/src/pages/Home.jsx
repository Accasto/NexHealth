import { Link } from "react-router-dom";
import { Stethoscope, Users, ShieldCheck, ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar";
import Reveal from "../components/Reveal";
import SystemTabs from "../components/SystemTabs";
import VitalsCard from "../components/VitalsCard";
import FaqAccordion from "../components/FaqAccordion";
import WaveFooter from "../components/WaveFooter";

const registro = [
  {
    icon: Stethoscope,
    tag: "sinal precoce",
    accent: "blue",
    title: "Diagnóstico precoce muda tudo",
    text: "Quanto antes um sinal é percebido e investigado com um profissional, maiores as chances de um tratamento simples e bem-sucedido.",
  },
  {
    icon: Users,
    tag: "histórico familiar",
    accent: "rose",
    title: "O que sua família já enfrentou importa",
    text: "Ter parentes próximos que já passaram por câncer aumenta a atenção necessária com exames preventivos.",
  },
  {
    icon: ShieldCheck,
    tag: "hábito diário",
    accent: "amber",
    title: "Prevenção é rotina, não é evento único",
    text: "Sono, alimentação, atividade física e saúde emocional em dia reduzem fatores de risco de forma real.",
  },
];

const accentStyles = {
  blue: { badge: "bg-blue-600", tag: "text-blue-600 bg-blue-50" },
  rose: { badge: "bg-rose-500", tag: "text-rose-600 bg-rose-50" },
  amber: { badge: "bg-amber-500", tag: "text-amber-600 bg-amber-50" },
};

const WRAP = "mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-20";

function Home() {
  return (
    <div id="topo" className="min-h-screen w-full overflow-x-hidden bg-white">
      <Navbar />

      <section className="bg-grid relative overflow-hidden pb-24 pt-32 sm:pb-28 sm:pt-40">
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -left-20 top-16 h-72 w-72 rounded-full bg-rose-300/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-float-slower pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-sky-200/40 blur-3xl"
        />

        <div
          className={`${WRAP} relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16`}
        >
          <div>
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 font-mono text-xs text-blue-600">
              <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-blue-600" />
              monitoramento em tempo real
            </span>

            <h1 className="font-display animate-fade-up mt-6 text-4xl font-semibold leading-[1.1] text-slate-900 [animation-delay:80ms] sm:text-5xl lg:text-6xl">
              Cuidar da saúde não devia esperar um susto
            </h1>

            <p className="animate-fade-up mt-6 max-w-lg text-base leading-relaxed text-slate-600 [animation-delay:160ms] sm:text-lg">
              O NexHealth nasceu de uma perda próxima, pra lembrar que prevenção
              salva vidas. Agenda, sintomas, corpo e mente em um só lugar — com
              apoio de uma IA que orienta, nunca diagnostica.
            </p>

            <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-3 [animation-delay:240ms] sm:gap-4">
              <Link
                to="/agenda"
                className="hover-heartbeat group inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3.5 font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Entrar no dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#prevencao"
                className="hover-heartbeat inline-flex items-center gap-2 rounded-full bg-blue-50 px-6 py-3.5 font-semibold text-blue-700 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Por que prevenção
              </a>
            </div>
          </div>

          <div className="animate-fade-up ml-auto w-full max-w-xs [animation-delay:200ms]">
            <VitalsCard />
          </div>
        </div>
      </section>

      <section id="sistema" className="py-20 sm:py-24 lg:py-28">
        <div className={WRAP}>
          <Reveal className="mb-10 max-w-xl sm:mb-12">
            <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
              o sistema
            </p>
            <h2 className="font-display mt-3 text-2xl font-semibold text-slate-900 sm:text-3xl lg:text-4xl">
              Quatro áreas, um só lugar
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <SystemTabs />
          </Reveal>
        </div>
      </section>

      <section
        id="prevencao"
        className="border-t border-blue-50 bg-blue-50/30 py-20 sm:py-24 lg:py-28"
      >
        <div className={WRAP}>
          <Reveal className="mb-10 max-w-xl sm:mb-12">
            <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
              por que isso importa
            </p>
            <h2 className="font-display mt-3 text-2xl font-semibold text-slate-900 sm:text-3xl lg:text-4xl">
              O que motiva cada linha de código do NexHealth
            </h2>
          </Reveal>

          <div className="flex flex-col">
            {registro.map(({ icon: Icon, tag, accent, title, text }, i) => (
              <Reveal key={title} delay={i * 100}>
                <article
                  className={`flex gap-4 border-t border-blue-100 py-7 sm:gap-5 ${
                    i === registro.length - 1 ? "border-b" : ""
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${accentStyles[accent].badge}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <div>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide ${accentStyles[accent].tag}`}
                    >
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
              As informações desta página têm caráter educativo e não substituem
              orientação médica. Em caso de dúvida, procure sempre um
              profissional de saúde.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-24 lg:py-28">
        <div className={WRAP}>
          <Reveal className="mb-10 max-w-xl sm:mb-12">
            <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
              perguntas frequentes
            </p>
            <h2 className="font-display mt-3 text-2xl font-semibold text-slate-900 sm:text-3xl lg:text-4xl">
              Antes de você entrar no sistema
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <FaqAccordion />
          </Reveal>
        </div>
      </section>

      <Reveal>
        <section className="border-t border-blue-50 py-20">
          <div className={WRAP}>
            <div className="rounded-2xl bg-linear-to-br from-blue-600 to-sky-500 p-8 text-center sm:p-10">
              <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                Comece a acompanhar sua saúde hoje
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-blue-50">
                Agenda, saúde física, saúde emocional e assistente de IA — tudo
                pensado pra caber na sua rotina.
              </p>
              <Link
                to="/agenda"
                className="hover-heartbeat mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Acessar o sistema
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      <WaveFooter />
    </div>
  );
}

export default Home;
