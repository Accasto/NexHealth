import { Moon, Droplets, Footprints, Scale, Dumbbell, Utensils, Smile, CalendarClock, MapPin } from "lucide-react";
import { LIMITE_CARTOES, formatarData, formatarDataHora } from "../lib/cartoesIA";

const STATUS_AGENDA = {
  agendado: { rotulo: "Agendado", classe: "bg-blue-100 text-blue-700" },
  confirmado: { rotulo: "Confirmado", classe: "bg-emerald-100 text-emerald-700" },
  concluido: { rotulo: "Concluído", classe: "bg-slate-200 text-slate-600" },
  cancelado: { rotulo: "Cancelado", classe: "bg-red-100 text-red-700" },
};

function Linha({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-slate-600">
      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      {children}
    </span>
  );
}

function CartaoFisica({ registro }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-blue-100 bg-blue-50/60 p-3">
      <p className="text-xs font-semibold text-blue-700">{formatarData(registro.data)}</p>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {registro.sono_horas != null && <Linha icon={Moon}>{registro.sono_horas} h de sono</Linha>}
        {registro.agua_litros != null && <Linha icon={Droplets}>{registro.agua_litros} L de água</Linha>}
        {registro.passos != null && <Linha icon={Footprints}>{registro.passos} passos</Linha>}
        {registro.peso_kg != null && <Linha icon={Scale}>{registro.peso_kg} kg</Linha>}
        {registro.exercicio_tipo && (
          <Linha icon={Dumbbell}>
            {registro.exercicio_tipo}
            {registro.exercicio_min != null ? `, ${registro.exercicio_min} min` : ""}
          </Linha>
        )}
      </div>
    </div>
  );
}

function CartaoAlimentacao({ registro }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
          <Utensils className="h-3.5 w-3.5" />
          {registro.refeicao}
        </span>
        <span className="text-[11px] text-slate-400">{formatarData(registro.data)}</span>
      </div>
      <p className="text-xs text-slate-600">{registro.descricao}</p>
    </div>
  );
}

function CartaoEmocional({ registro }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-violet-100 bg-violet-50/60 p-3">
      <p className="text-xs font-semibold text-violet-700">{formatarData(registro.data)}</p>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        <Linha icon={Smile}>Humor {registro.humor}/5</Linha>
        {registro.estresse != null && <Linha icon={Smile}>Estresse {registro.estresse}/5</Linha>}
      </div>
      {registro.nota && <p className="text-xs text-slate-600">{registro.nota}</p>}
    </div>
  );
}

function CartaoAgenda({ registro }) {
  const status = STATUS_AGENDA[registro.status] ?? STATUS_AGENDA.agendado;
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-emerald-800">{registro.titulo}</p>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${status.classe}`}>
          {status.rotulo}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        <Linha icon={CalendarClock}>{formatarDataHora(registro.data_hora)}</Linha>
        {registro.local && <Linha icon={MapPin}>{registro.local}</Linha>}
      </div>
      {registro.especialidade && <p className="text-xs text-slate-500">{registro.especialidade}</p>}
    </div>
  );
}

const CARTAO_POR_TIPO = {
  fisica: CartaoFisica,
  alimentacao: CartaoAlimentacao,
  emocional: CartaoEmocional,
  agenda: CartaoAgenda,
};

function CartoesRegistros({ grupos }) {
  if (!grupos || grupos.length === 0) return null;

  return (
    <div className="flex w-full flex-col gap-3">
      {grupos.map((grupo, indice) => {
        const Cartao = CARTAO_POR_TIPO[grupo.tipo];
        const visiveis = grupo.itens.slice(0, LIMITE_CARTOES);
        const restantes = grupo.itens.length - visiveis.length;
        return (
          <div key={`${grupo.tipo}-${indice}`} className="flex flex-col gap-2">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {grupo.titulo} ({grupo.itens.length})
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {visiveis.map((registro, i) => (
                <Cartao key={registro.id ?? i} registro={registro} />
              ))}
            </div>
            {restantes > 0 && (
              <p className="text-[11px] text-slate-400">
                e mais {restantes} {restantes === 1 ? "registro" : "registros"} na tela do módulo
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default CartoesRegistros;
