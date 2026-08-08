import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus } from "lucide-react";

const faqs = [
  {
    question: "O NexHealth substitui uma consulta médica?",
    answer:
      "Não. O sistema ajuda a organizar consultas, sintomas e hábitos, e a assistente de IA só dá orientações gerais de bem-estar. Diagnóstico e tratamento são sempre com um profissional de saúde.",
  },
  {
    question: "Meus dados de saúde ficam salvos onde?",
    answer:
      "Nesta fase do projeto, os dados ficam salvos localmente no banco do sistema, pensado pra uso individual. Autenticação multiusuário e mais camadas de segurança estão planejadas como evolução futura.",
  },
  {
    question: "A assistente de IA indica remédios?",
    answer:
      "Não, em nenhuma hipótese. Ela ajuda a registrar sintomas e sugere quando procurar qual tipo de profissional, mas nunca cita medicamentos nem incentiva automedicação.",
  },
  {
    question: "Por que o foco em conscientização sobre câncer?",
    answer:
      "O projeto nasceu de uma perda pessoal próxima. A ideia é lembrar, com dados e hábitos, que prevenção e diagnóstico precoce mudam desfechos reais.",
  },
];

function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      {faqs.map((faq, i) => {
        const isOpen = openIndex === i;
        return (
          <div
            key={faq.question}
            className="overflow-hidden rounded-2xl border border-blue-100 bg-blue-50/40"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              aria-expanded={isOpen}
            >
              <span className="font-display font-semibold text-slate-900">
                {faq.question}
              </span>
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ duration: 0.25 }}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"
              >
                <Plus className="h-4 w-4" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default FaqAccordion;
