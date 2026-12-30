/* A conta do plano Kaiabí. Fonte: regras-do-plano.md (repositório das apresentações).
   Mudou regra do plano: muda aqui, roda `node conferir.mjs` e ele aponta o texto que ficou velho. */
export const ATIVACAO = 8;                       // R$ por pessoa ativa no mês, da 1ª à 5ª geração
export const INICIO = {                          // % sobre os pontos (R$ 3 pagos = 1 ponto = R$ 1)
  pro: [.20, .10, .065, .054, .035],
  emp: [.10, .06, .06, 0, 0],
};
/* primeiros R$ 100 do mês em preço cheio, o resto com 50% de desconto */
export const pago = tabela => Math.min(tabela, 100) + Math.max(0, tabela - 100) / 2;
/* quanto uma pessoa ativa da geração g (0 = 1ª) gera para você no mês */
export const porPessoa = (g, plano = 'pro', tabela = 200) => ATIVACAO + INICIO[plano][g] * pago(tabela) / 3;
/* lucro de atender clientes no preço de tabela */
export const clientes = (n, ticket = 150) => n * ticket - pago(n * ticket);
/* rede com `mesa` pessoas na sua mesa, cada uma trazendo `traz`, e `fica` (0 a 1) seguindo ativas */
export function rede({ mesa, traz, ger = 3, fica = 1, plano = 'pro', tabela = 200 }) {
  let n = mesa * fica, pessoas = 0, total = 0;
  for (let g = 0; g < ger; g++) { pessoas += n; total += n * porPessoa(g, plano, tabela); n *= traz * fica; }
  return { pessoas, total };
}
/* carreira: pontos no mês, diretos ativos, %, parte dos pontos que uma linha só pode somar (VME) */
export const CARREIRA = [
  ['Bronze', 2000, 4, 5, .5], ['Prata', 6000, 4, 8, .5], ['Ouro', 15000, 4, 11, .4], ['Rubi', 30000, 5, 14, .4], ['Diamante', 60000, 6, 20, .3],
  ['Duplo Diamante', 200000, 8, 20, .25], ['Triplo Diamante', 600000, 12, 20, .25], ['Ônix', 1500000, 12, 20, .2], ['Imperial Ônix', 3000000, 12, 20, .2],
];
