[← NutriNow](README.md)　 /　 Engenharia de requisitos e qualidade

# Quem pode liberar um relatório?

Imagine que a profissional aprove a versão 1 e comece a preparar a versão 2. Se a página do paciente buscar simplesmente o registro mais recente, poderá exibir um texto em edição. Se ocultar tudo durante a revisão, o paciente perderá acesso à versão já aprovada.

## Duas versões, duas responsabilidades

O [modelo de revisão](revisao.mjs) guarda referências separadas para o material em trabalho e para o último relatório liberado. A ação de aprovar é o único ponto que atualiza a segunda referência.

```mermaid
flowchart TD
  A[Preparação com ou sem IA] --> B[Rascunho numerado]
  B --> C{Decisão da nutricionista vinculada}
  C -->|Devolver| D[Ajustes]
  D -->|Nova versão| B
  C -->|Aprovar| E[Versão liberada]
  E --> F[Consulta pelo paciente titular]
```

**Uma decisão atrasada.** Se a profissional abrir a versão 2 em uma aba e preparar a versão 3 em outra, a aprovação da versão 2 deve falhar. O modelo confere número e estado antes de aceitar a decisão. Em um banco compartilhado, essa verificação e a gravação precisam acontecer de forma atômica.

**Uma decisão sem vínculo.** A função de revisão verifica o papel, a identidade da profissional, o vínculo ativo e o consentimento vigente. O exemplo recebe esse contexto por parâmetro para facilitar os testes. Em produção, a identidade precisa vir da sessão autenticada e as permissões devem ser verificadas no servidor. Confiar em parâmetros enviados pelo navegador permitiria que o próprio cliente declarasse seus privilégios.

O histórico didático registra versão, estado e origem sem duplicar o texto do relatório. Uma trilha de auditoria persistente também exigiria autoria, horário e proteção contra alterações.

## Como perder 1.003 linhas sem receber um erro

O [exemplo de exportação](exportacao.mjs) solicita 500 linhas por vez. A fonte de teste limita cada resposta a 200. Encerrar a leitura na primeira página curta entregaria apenas 200 dos 1.203 registros esperados.

| Consultas | Linhas recebidas | Total acumulado |
| --- | ---: | ---: |
| 1 a 6 | 200 em cada | 1.200 |
| 7 | 3 | 1.203 |
| 8 | 0 | 1.203 |

O cursor avança pelo último ID recebido. A rotina rejeita IDs repetidos e, quando há uma contagem independente, interrompe a entrega se o total divergir. A consulta deve usar uma chave única e estável, a mesma ordenação e os mesmos filtros de acesso em todas as páginas.

**Limite da estratégia.** Uma exclusão e uma inserção podem manter a mesma contagem. Para garantir uma fotografia exata de dados que mudam durante a exportação, uma alternativa é ler todas as páginas sob o mesmo instantâneo transacional. A implementação em memória também consome espaço proporcional ao volume exportado.

## Reprodução

Execute `node --test nutrinow.test.mjs` para conferir os cenários isolados. Para avançar da regra de negócio até a implantação, o próximo teste seria executar duas aprovações concorrentes em um banco de homologação com contas fictícias e conferir se apenas uma transição foi gravada.
