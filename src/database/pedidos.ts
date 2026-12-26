export interface Pedido {
  id: number;
  nome: string;
  telefone: string;
  destino: string;
  data: string; // ISO 8601
  atendido: boolean;
}

// Dados em memória até o banco de dados ser conectado.
export const pedidos: Pedido[] = [];
const LIMITE = 50;
let proximoId = 1;

export function inserirPedido(dados: Omit<Pedido, 'id' | 'data' | 'atendido'>): Pedido {
  const pedido: Pedido = { id: proximoId++, data: new Date().toISOString(), atendido: false, ...dados };
  pedidos.push(pedido);
  if (pedidos.length > LIMITE) pedidos.shift(); // descarta o mais antigo
  return pedido;
}

// Exemplos para a lista não começar vazia na demonstração.
if (process.env.ADMIN_DEMO === 'true' || process.env.MODO_DESENVOLVIMENTO === 'true') {
  inserirPedido({ nome: 'João Exemplo', telefone: '(21) 90000-5678', destino: 'Ouro Preto' }).atendido = true;
  inserirPedido({ nome: 'Maria Exemplo', telefone: '(31) 90000-1234', destino: 'Gramado' });
}
