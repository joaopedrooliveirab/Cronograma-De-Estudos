<!--
Sync Impact Report
- Version change: (template não preenchido) → 1.0.0
- Modified principles: nenhum renomeado (todos os placeholders foram definidos pela primeira vez)
- Added principles: I. Clean Code; II. Simplicidade; III. Modularidade; IV. Manutenibilidade;
  V. Integridade dos Dados; VI. Qualidade
- Added sections: Escopo e Restrições; Fluxo de Desenvolvimento
- Removed sections: nenhuma
- Follow-up TODOs: nenhum
-->
# Cronograma Orgânico Constitution

## Core Principles

### I. Clean Code
O código MUST priorizar legibilidade: nomes significativos e consistentes, funções e arquivos
com propósito claro e organização previsível. Comentários MUST explicar o "porquê", não repetir
o "o quê". Rationale: o código é lido muito mais vezes do que escrito.

### II. Simplicidade
A solução mais simples que atende ao requisito MUST ser escolhida. Abstrações prematuras e
funcionalidades fora do escopo definido na especificação MUST NOT ser introduzidas. Qualquer
complexidade adicional MUST ser justificada pela necessidade presente, não por uso hipotético.

### III. Modularidade
Responsabilidades MUST ser separadas em unidades coesas. Componentes MUST ser reutilizados
quando houver repetição real; a extração SHOULD ocorrer somente quando o reuso for concreto.

### IV. Manutenibilidade
Mudanças e expansões futuras MUST ser possíveis sem reescrever o que já existe. Dependências
entre partes do projeto MUST ser explícitas e mínimas, e decisões não óbvias MUST ficar
registradas na documentação do recurso (spec/plan).

### V. Integridade dos Dados
Os registros do usuário MUST permanecer consistentes e preservados. Operações que alteram ou
removem dados MUST validar a entrada, MUST NOT causar perda silenciosa e SHOULD ser
reversíveis ou confirmadas pelo usuário. Rationale: perder o histórico do usuário é a falha
de maior impacto do projeto.

### VI. Qualidade
Toda funcionalidade essencial MUST ser validada manualmente antes de ser considerada
concluída, seguindo os cenários descritos na especificação. Testes automatizados estão fora do
escopo do MVP e MUST NOT ser exigidos nesta fase.

## Escopo e Restrições

O projeto é de pequeno porte, inicialmente de uso pessoal. Esta constituição MUST NOT impor
escolhas tecnológicas específicas; a stack é definida no plano de cada recurso. Requisitos de
escala, multiusuário ou publicação só entram no escopo mediante emenda ou nova especificação.

## Fluxo de Desenvolvimento

Cada recurso segue o fluxo spec → plan → tasks → implementação, mantendo as mudanças pequenas
e focadas. Antes de concluir um recurso, o autor MUST verificar o cumprimento destes princípios
e a validação manual dos cenários essenciais. Desvios MUST ser justificados no plano.

## Governance

Esta constituição prevalece sobre outras práticas do projeto. Emendas são feitas diretamente no
arquivo, com descrição da mudança e atualização da versão e da data. Versionamento semântico:
MAJOR para remoção ou redefinição incompatível de princípios; MINOR para novo princípio ou
expansão material; PATCH para esclarecimentos e correções de redação. A conformidade é revisada
pelo autor ao concluir cada recurso (planejamento e implementação).

**Version**: 1.0.0 | **Ratified**: 2026-12-21 | **Last Amended**: 2026-12-21
