import { Link } from "react-router-dom";
import {
  Stethoscope,
  Users,
  ShieldCheck,
  ArrowRight,
  ClipboardList,
} from "lucide-react";
import Navbar from "../components/Navbar";
import OfficeIntro from "../components/OfficeIntro";
import Reveal from "../components/Reveal";

const registro = [
  {
    icon: Stethoscope,
    tag: "sinal precoce",
    accent: "blue",
    title: "Diagnóstico precoce muda tudo",
    text: "Quanto antes um sinal é percebido e investigado com um profissional, maiores as chances de um tratamento simples e bem-sucedido. Exames de rotina continuam sendo a forma mais eficaz de prevenção que existe.",
  },
  {
    icon: Users,
    tag: "histórico familiar",
    accent: "rose",
    title: "O que sua família já enfrentou importa",
    text: "Ter parentes próximos que já passaram por câncer aumenta a atenção necessária com exames preventivos. Registrar esse histórico ajuda você e seu médico a agir antes, não depois.",
  },
  {
    icon: ShieldCheck,
    tag: "hábito diário",
    accent: "blue",
    title: "Prevenção é rotina, não é evento único",
    text: "Sono, alimentação, atividade física e saúde emocional em dia reduzem fatores de risco de forma real. O NexHealth existe pra transformar esse acompanhamento em hábito, não em lembrança isolada.",
  },
];

const ticker = [
  "Exames de rotina salvam vidas",
  "Histórico familiar é fator de risco real",
  "Sono e imunidade estão conectados",
  "Autoexame não substitui avaliação médica",
  "Cuidado constante > reação tardia",
];

const accentStyles = {
  blue: {
    badge: "bg-linear-to-br from-blue-500 to-sky-400",
    tag: "text-blue-600 bg-blue-50",
  },
  rose: {
    badge: "bg-linear-to-br from-rose-400 to-rose-300",
    tag: "text-rose-600 bg-rose-50",
  },
};

function Home() {
  return (
    <div id="topo" className="min-h-screen overflow-x-hidden bg-white">
      <Navbar />

      <OfficeIntro />

      <Reveal>
        <div
          className="relative overflow-hidden border-y border-slate-100 bg-slate-50 py-3"
          role="marquee"
          aria-label="Fatos sobre prevenção"
        >
          <div className="animate-ticker flex w-max gap-10 whitespace-nowrap">
            {[...ticker, ...ticker].map((fact, i) => (
              <span
                key={i}
                className="font-mono text-xs tracking-wide text-slate-500"
              >
                {fact}
              </span>
            ))}
          </div>
        </div>
      </Reveal>

      <section id="prevencao" className="relative px-6 py-24 sm:py-28">
        <div className="mx-auto max-w-3xl">
          <Reveal className="mb-14 max-w-xl">
            <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
              por que isso importa
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
              Três coisas que motivam cada linha de código do NexHealth
            </h2>
          </Reveal>

          <div className="flex flex-col">
            {registro.map(({ icon: Icon, tag, accent, title, text }, i) => (
              <Reveal key={title} delay={i * 120}>
                <article
                  className={`group relative flex gap-5 border-t border-dashed border-slate-200 py-8 ${
                    i === registro.length - 1 ? "border-b" : ""
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white ${accentStyles[accent].badge}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>

                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wide ${accentStyles[accent].tag}`}
                    >
                      {tag}
                    </span>
                    <h3 className="font-display mt-2 text-xl font-semibold text-slate-900">
                      {title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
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
              orientação médica. Em caso de dúvida sobre sintomas, procure
              sempre um profissional de saúde.
            </p>
          </Reveal>
        </div>
      </section>

      <Reveal>
        <section id="sistema" className="px-6 pb-24">
          <div className="mx-auto max-w-2xl rotate-[-0.6deg] rounded-3xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-10 text-center shadow-sm">
            <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm">
              <ClipboardList className="h-5 w-5 text-blue-600" />
            </span>
            <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
              guia de encaminhamento
            </p>
            <h2 className="font-display mt-3 text-2xl font-semibold text-slate-900 sm:text-3xl">
              Comece a acompanhar sua saúde hoje
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-slate-600">
              Agenda médica, saúde física, saúde emocional e uma assistente de
              IA — tudo pensado pra caber na sua rotina.
            </p>
            <Link
              to="/agenda"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-blue-600 to-sky-500 px-7 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/25 transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Acessar o sistema
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </Reveal>

      <footer className="border-t border-slate-100 px-6 py-8 text-center font-mono text-xs text-slate-400">
        NexHealth © 2026. Todos os direitos reservados.
      </footer>
    </div>
  );
}

export default Home;
