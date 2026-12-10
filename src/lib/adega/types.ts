export type Zona = "Aguardo" | "Prateleira" | "Lixo";
export interface Bebida {
  _id: string;
  nome: string;
  tipo: string;
  categoriaBacklog: Zona;
  preco: number;
  emDesconto: boolean;
  percentualDesconto: number;
  imagemUrl: string;
  possibilidadesDrinks: string[];
  combinacoesComidas: string[];
  mediaNota: number;
  totalAvaliacoes: number;
  descricao?: string;
  precoFinal?: number;
  createdAt?: string;
}
export type BebidaInput = Pick<
  Bebida,
  | "nome"
  | "tipo"
  | "categoriaBacklog"
  | "preco"
  | "emDesconto"
  | "percentualDesconto"
  | "imagemUrl"
  | "possibilidadesDrinks"
  | "combinacoesComidas"
  | "descricao"
>;
export interface Usuario {
  id?: string;
  _id?: string;
  nome: string;
  email: string;
  tipo: "admin" | "cliente";
  ativo?: boolean;
}
export interface Degustador {
  _id: string;
  nome: string;
  apelido?: string;
  especialidade: string;
  biografia?: string;
  usuarioId: string | { _id: string; nome: string; email: string };
  aguardo: (string | Bebida)[];
  prateleira: (string | Bebida)[];
  lixo: (string | Bebida)[];
}
export interface Comentario {
  _id: string;
  bebida: string | { _id: string; nome?: string };
  degustador: string | { _id: string; nome?: string; apelido?: string };
  nota: number;
  texto: string;
  createdAt?: string;
}
export interface Sessao {
  usuario: Usuario;
  token: string;
}
export const zonas: Zona[] = ["Aguardo", "Prateleira", "Lixo"];
export function referenciaId(value: string | { _id: string }) {
  return typeof value === "string" ? value : value._id;
}
