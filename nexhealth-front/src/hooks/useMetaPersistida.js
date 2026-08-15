import { useEffect, useState } from "react";

function useMetaPersistida(chave, valorPadrao) {
  const [meta, setMeta] = useState(() => {
    if (typeof window === "undefined") return valorPadrao;
    const salvo = window.localStorage.getItem(chave);
    const numero = Number(salvo);
    return salvo && !Number.isNaN(numero) ? numero : valorPadrao;
  });

  useEffect(() => {
    window.localStorage.setItem(chave, String(meta));
  }, [chave, meta]);

  return [meta, setMeta];
}

export default useMetaPersistida;
