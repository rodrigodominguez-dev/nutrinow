![NutriNow • Tecnologia para o acompanhamento nutricional com Luanna Costa Moraes](capa.svg)

[**Acessar a plataforma ↗**](https://nutrinowbr.lovable.app)　·　[Conhecer a nutricionista](https://nutrinowbr.lovable.app/luanna)　·　[Estudo técnico](ESTUDO.md)　·　[Ver testes](nutrinow.test.mjs)

# NutriNow | Engenharia de software aplicada à nutrição

**Como usar IA para organizar informações do acompanhamento sem entregar ao paciente um rascunho ainda em revisão?** Essa pergunta orientou uma das decisões centrais do NutriNow. A plataforma conecta a rotina alimentar do paciente ao trabalho da nutricionista **Luanna Costa Moraes**, que conduz a avaliação e a prescrição nutricional nos atendimentos.

Sou **[Rodrigo Dominguez](https://www.linkedin.com/in/rodrigo-dominguez-651561146/)**, estudante de Análise e Desenvolvimento de Sistemas na Universidade Católica de Brasília. Trabalhei na definição dos requisitos, nos fluxos de paciente e profissional e no desenvolvimento com Lovable e assistência de IA. Neste repositório, traduzi duas decisões do produto em regras que podem ser executadas e testadas.

## Do requisito ao teste

| Situação | Decisão de engenharia | Como verificar |
| --- | --- | --- |
| Um relatório recebe correções durante a revisão | Separar a versão em edição da última liberada | [Fluxo de revisão](revisao.mjs) |
| Outra profissional tenta aprovar o relatório | Conferir identidade, vínculo e consentimento além do perfil | [Testes de autorização](nutrinow.test.mjs) |
| O servidor entrega menos linhas do que o solicitado | Avançar pelo último identificador e conferir a contagem final | [Exportação paginada](exportacao.mjs) |

## Execute em menos de um minuto

Com Node.js 18 ou superior, sem instalar pacotes ou configurar uma conta, rode na pasta do repositório

```sh
node demo.mjs
node --test nutrinow.test.mjs
```

A [demonstração](demo.mjs) acompanha a devolução da primeira versão de um relatório e a liberação da segunda. Depois, exporta **1.203 registros fictícios em 8 consultas**, incluindo a consulta final vazia. A suíte reúne **13 testes automatizados**.

## Produto e escopo público

A plataforma web usa **React, TypeScript, TanStack Start, Supabase e PostgreSQL**. O paciente pode organizar seu diário alimentar e consultar o plano. A área profissional reúne acompanhamento e revisão de relatórios.

O código público roda em memória, com JavaScript e Node.js. A exportação adapta uma rotina do projeto. A revisão é um modelo didático independente. Os testes verificam esses exemplos e não avaliam a segurança do ambiente de produção. Dados de pacientes, credenciais e o sistema interno permanecem privados.
