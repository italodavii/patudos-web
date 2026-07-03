// Fonte única das opções da entrevista de triagem.
// Os MESMOS códigos vão para o backend (colunas estruturadas) e voltam para a ficha do admin.
// `risco: true` marca a resposta que deve acender o ALERTA VERMELHO na ficha do adotante.

export const OPCOES = {
  tipoResidencia: [
    { code: "CASA", label: "Casa" },
    { code: "APARTAMENTO", label: "Apartamento" },
  ],
  imovelSeguro: [
    { code: "SEGURO", label: "Sim, totalmente seguro/telado" },
    { code: "NAO_SEGURO", label: "Não possui atualmente", risco: true },
  ],
  tipoPosse: [
    { code: "PROPRIO", label: "Próprio" },
    { code: "ALUGADO", label: "Alugado" },
  ],
  alugadoAutorizaPets: [
    { code: "SIM", label: "Sim" },
    { code: "NAO", label: "Não", risco: true },
  ],
  tempoSozinho: [
    { code: "MENOS_4H", label: "Menos de 4h" },
    { code: "ENTRE_4_8H", label: "4–8h" },
    { code: "MAIS_8H", label: "Mais de 8h", risco: true },
  ],
  outrosAnimais: [
    { code: "NENHUM", label: "Não possuo" },
    { code: "CACHORRO", label: "Cachorro(s)" },
    { code: "GATO", label: "Gato(s)" },
    { code: "OUTROS", label: "Outros" },
  ],
  animaisVacinadosCastrados: [
    { code: "TODOS", label: "Sim, todos" },
    { code: "ALGUNS", label: "Alguns", risco: true },
    { code: "NENHUM", label: "Não", risco: true },
  ],
  familiaDeAcordo: [
    { code: "TODOS_APROVAM", label: "Sim, todos aprovam" },
    { code: "DIVERGENCIAS", label: "Há divergências", risco: true },
  ],
};

// Rótulo legível de um código (para a ficha do admin). Fallback no próprio código.
export const rotulo = (campo, code) =>
  OPCOES[campo]?.find((o) => o.code === code)?.label || code || "—";

// A resposta é de risco? (controla o destaque vermelho na ficha).
export const isRisco = (campo, code) =>
  !!OPCOES[campo]?.find((o) => o.code === code)?.risco;
