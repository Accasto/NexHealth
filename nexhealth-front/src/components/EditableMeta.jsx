import { useState } from "react";
import { Pencil } from "lucide-react";

function EditableMeta({
  meta,
  unidade,
  onChange,
  step = 1,
  min = 1,
  max = 100,
  className = "",
}) {
  const [editando, setEditando] = useState(false);
  const [valor, setValor] = useState(meta);

  function confirmar() {
    const numero = Number(valor);
    if (!Number.isNaN(numero) && numero > 0) onChange(numero);
    setEditando(false);
  }

  if (editando) {
    return (
      <span className={`inline-flex items-center gap-1 ${className}`}>
        meta de
        <input
          autoFocus
          type="number"
          step={step}
          min={min}
          max={max}
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && confirmar()}
          onBlur={confirmar}
          className="w-10 rounded border border-current/30 bg-transparent px-1 py-0.5 text-center focus:outline-none"
        />
        {unidade}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setValor(meta);
        setEditando(true);
      }}
      className={`group inline-flex items-center gap-1 ${className}`}
    >
      meta de {meta}
      {unidade}
      <Pencil className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-70" />
    </button>
  );
}

export default EditableMeta;
