import { Link } from "react-router-dom";
import { Stethoscope, Users, ShieldCheck, ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar";
import Reveal from "../components/Reveal";
import SystemTabs from "../components/SystemTabs";
import VitalsCard from "../components/VitalsCard";

const registro = [
  {
    icon: Stethoscope,
    tag: "sinal precoce",
    title: "Diagnóstico precoce muda tudo",
    text: "Quanto antes um sinal é percebido e investigado com um profissional, maiores as chances de um tratamento simples e bem-sucedido.",
  },
  {
    icon: Users,
    tag: "histórico familiar",
    title: "O que sua família já enfrentou importa",
    text: "Ter parentes próximos que já passaram por câncer aumenta a atenção necessária com exames preventivos.",
  },
  {
    icon: ShieldCheck,
    tag: "hábito diário",
    title: "Prevenção é rotina, não é evento único",
    text: "Sono, alimentação, atividade física e saúde emocional em dia reduzem fatores de risco de forma real.",
  },
];

function Home() {
  return (
    <div id="topo" className="min-h-screen bg-white">
      <Navbar />

      {/* HERO */}
      <section className="bg-grid relative overflow-hidden px-6 py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-mono text-xs text-slate-500">
              <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-emerald-500" />
              monitoramento em tempo real
            </span>

            <h1 className="font-display animate-fade-up mt-6 text-5xl font-semibold leading-[1.05] text-slate-900 [animation-delay:80ms] sm:text-6xl">
              Cuidar da saúde não devia esperar um susto
            </h1>

            <p className="animate-fade-up mt-6 max-w-lg text-lg leading-relaxed text-slate-600 [animation-delay:160ms]">
              O NexHealth nasceu de uma perda próxima, pra lembrar que prevenção
              salva vidas. Agenda, sintomas, corpo e mente em um só lugar — com
              apoio de uma IA que orienta, nunca diagnostica.
            </p>

            <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-4 [animation-delay:240ms]">
              <Link
                to="/agenda"
                className="group inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Entrar no dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#prevencao"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-6 py-3.5 font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Por que prevenção
              </a>
            </div>
          </div>

          <div className="animate-fade-up mx-auto w-full max-w-xs [animation-delay:200ms]">
            <VitalsCard />
          </div>
        </div>
      </section>

      {/* ABAS -- prévia interativa do sistema */}
      <section id="sistema" className="px-6 py-24 sm:py-28">
        <div className="mx-auto max-w-4xl">
          <Reveal className="mb-12 max-w-xl">
            <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
              o sistema
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
              Quatro áreas, um só lugar
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <SystemTabs />
          </Reveal>
        </div>
      </section>

      {/* LISTA DE CONSCIENTIZAÇÃO */}
      <section
        id="prevencao"
        className="border-t border-slate-100 px-6 py-24 sm:py-28"
      >
        <div className="mx-auto max-w-3xl">
          <Reveal className="mb-12 max-w-xl">
            <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
              por que isso importa
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
              O que motiva cada linha de código do NexHealth
            </h2>
          </Reveal>

          <div className="flex flex-col">
            {registro.map(({ icon: Icon, tag, title, text }, i) => (
              <Reveal key={title} delay={i * 100}>
                <article
                  className={`flex gap-5 border-t border-slate-100 py-7 ${
                    i === registro.length - 1 ? "border-b" : ""
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wide text-slate-400">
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

      {/* CTA final -- limpo, sem exageros */}
      <Reveal>
        <section className="border-t border-slate-100 px-6 py-24">
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-slate-50/60 p-10 text-center">
            <h2 className="font-display text-2xl font-semibold text-slate-900 sm:text-3xl">
              Comece a acompanhar sua saúde hoje
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-slate-600">
              Agenda, saúde física, saúde emocional e assistente de IA — tudo
              pensado pra caber na sua rotina.
            </p>
            <Link
              to="/agenda"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Acessar o sistema
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </Reveal>

      <footer className="border-t border-slate-100 px-6 py-8 text-center font-mono text-xs text-slate-400">
        NexHealth · projeto de TCC com um propósito pessoal por trás.
      </footer>
    </div>
  );
}

export default Home;
