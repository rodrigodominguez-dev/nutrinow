import { criarCaso } from './revisao.mjs'
import { collectAll } from './exportacao.mjs'

const profissional = { id: 'n1', papel: 'nutricionista', vinculoAtivo: true, consentimentoVigente: true }
const paciente = { id: 'p1', papel: 'paciente' }
const caso = criarCaso(paciente.id, profissional.id)
const v1 = caso.preparar(profissional, 'Exemplo de texto para revisão', 'ia')
console.log('Antes da revisão:', caso.consultar(paciente) ?? 'nenhum relatório visível')
caso.decidir(profissional, v1, 'devolver')
const v2 = caso.preparar(profissional, 'Texto de demonstração revisado pela profissional')
caso.decidir(profissional, v2, 'aprovar')
console.table(caso.eventos(profissional))
console.log('Versão visível ao paciente:', caso.consultar(paciente).versao)

const dados = Array.from({ length: 1203 }, (_, i) => ({ id: i + 1 }))
let consultas = 0
const linhas = await collectAll('exemplo', async (cursor, tamanho) => {
  consultas++
  return dados.filter(r => r.id > Number(cursor)).slice(0, Math.min(tamanho, 200))
}, async () => dados.length)
console.log('Exportação de teste:', linhas.length, 'registros em', consultas, 'consultas, incluindo a página vazia final.')
