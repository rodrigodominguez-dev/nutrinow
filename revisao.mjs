/**
 * Modelo didático isolado. Não substitui as políticas de acesso do servidor.
 * O contexto representa atributos já verificados pelo serviço de identidade.
 * O paciente continua vendo a última versão liberada enquanto outra é revisada.
 */
export function criarCaso(paciente, profissional) {
  if (!paciente || !profissional || paciente === profissional) throw Error('Identidades inválidas')
  let atual = null
  let publicada = null
  let versao = 0
  const historico = []

  function autorizar(ctx) {
    if (ctx?.papel !== 'nutricionista' || ctx.id !== profissional ||
        ctx.vinculoAtivo !== true || ctx.consentimentoVigente !== true) {
      throw Error('Acesso negado')
    }
  }

  function registrar(estado, texto, origem) {
    atual = Object.freeze({ versao, estado, texto, origem })
    historico.push(Object.freeze({ versao, estado, origem }))
  }

  return {
    preparar(ctx, texto, origem = 'profissional') {
      autorizar(ctx)
      if (typeof texto !== 'string' || !texto.trim() || !['profissional', 'ia'].includes(origem)) {
        throw Error('Conteúdo inválido')
      }
      versao++
      registrar('rascunho', texto.trim(), origem)
      return versao
    },
    decidir(ctx, numero, decisao) {
      autorizar(ctx)
      if (!atual || numero !== versao || atual.estado !== 'rascunho') {
        throw Error('Versão indisponível')
      }
      if (!['aprovar', 'devolver'].includes(decisao)) throw Error('Decisão inválida')
      registrar(decisao === 'aprovar' ? 'liberado' : 'devolvido', atual.texto, atual.origem)
      if (decisao === 'aprovar') publicada = atual
    },
    consultar(ctx) {
      if (ctx?.papel !== 'paciente' || ctx.id !== paciente) throw Error('Acesso negado')
      return publicada
    },
    eventos(ctx) {
      autorizar(ctx)
      return historico.slice()
    }
  }
}
