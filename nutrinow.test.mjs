import test from 'node:test'
import assert from 'node:assert/strict'
import { criarCaso } from './revisao.mjs'
import { collectAll, ExportIncompleteError } from './exportacao.mjs'

const nutri = { id: 'n1', papel: 'nutricionista', vinculoAtivo: true, consentimentoVigente: true }
const paciente = { id: 'p1', papel: 'paciente' }
function iniciar() {
  const caso = criarCaso('p1', 'n1')
  caso.preparar(nutri, 'Texto A', 'ia')
  return caso
}
test('rascunho da IA permanece privado', () => {
  assert.equal(iniciar().consultar(paciente), null)
})
for (const [motivo, dados] of [
  ['IA', { papel: 'ia' }], ['paciente', paciente], ['outra profissional', { id: 'n2' }],
  ['vínculo encerrado', { vinculoAtivo: false }], ['consentimento revogado', { consentimentoVigente: false }]
]) {
  test('bloqueia aprovação por ' + motivo, () => {
    const caso = iniciar()
    assert.throws(() => caso.decidir({ ...nutri, ...dados }, 1, 'aprovar'), /Acesso negado/)
    assert.equal(caso.consultar(paciente), null)
  })
}
test('devolução exige nova versão', () => {
  const caso = iniciar()
  caso.decidir(nutri, 1, 'devolver')
  assert.throws(() => caso.decidir(nutri, 1, 'aprovar'), /Versão/)
  assert.equal(caso.consultar(paciente), null)
})
test('outra conta não vê conteúdo aprovado', () => {
  const caso = iniciar()
  caso.decidir(nutri, 1, 'aprovar')
  assert.throws(() => caso.consultar({ ...paciente, id: 'p2' }), /Acesso negado/)
})
test('a revisão preserva o último relatório aprovado e rejeita decisão antiga', () => {
  const caso = iniciar()
  caso.decidir(nutri, 1, 'aprovar')
  const v2 = caso.preparar(nutri, 'Texto B')
  assert.equal(caso.consultar(paciente).texto, 'Texto A')
  assert.throws(() => caso.decidir(nutri, 1, 'aprovar'), /Versão/)
  caso.decidir(nutri, v2, 'aprovar')
  assert.equal(caso.consultar(paciente).texto, 'Texto B')
  assert.throws(() => { caso.consultar(paciente).texto = 'alteração' }, TypeError)
  assert.equal(caso.eventos(nutri).length, 4)
})
test('exporta mais de mil linhas mesmo com limite menor por página', async () => {
  const dados = Array.from({ length: 1203 }, (_, i) => ({ id: i + 1 }))
  const resultado = await collectAll('teste', async cursor => dados.slice(Number(cursor), Number(cursor) + 200), async () => 1203)
  assert.deepEqual(resultado, dados)
})
test('interrompe quando uma página repete um ID', async () => {
  await assert.rejects(collectAll('teste', async () => [{ id: 1 }]), ExportIncompleteError)
})
test('recusa contagem divergente', async () => {
  await assert.rejects(collectAll('teste', async () => [], async () => 1), ExportIncompleteError)
})
test('propaga a falha de rede em vez de entregar exportação parcial', async () => {
  await assert.rejects(collectAll('teste', async cursor => {
    if (cursor) throw Error('rede')
    return [{ id: 1 }]
  }), /rede/)
})
