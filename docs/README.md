# Introdução

Informações básicas do projeto.

* **Projeto:** [ausência de coleta seletiva]
* **Repositório GitHub:** [https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2026-1-ti1-0427100-g11-ausencia-de-coleta-seletiva.git]
* **Membros da equipe:**

* [Tiago Belico](https://github.com/tiagoB140) 
* [David Aurélio](https://github.com/DavidAurelio07)
* [Saul Macedo](https://github.com/SaulMacedo) 
* [Daniel Tsuruga](https://github.com/DanielTsuruga)

A documentação do projeto é estruturada da seguinte forma:

1. Introdução
2. Contexto
3. Product Discovery
4. Product Design (**A entrega da fase de Concepção finaliza aqui**)
5. Metodologia
6. Solução
7. Referências Bibliográficas

✅ [Documentação de Design Thinking (MIRO)](files/processo-dt.pdf)

# Contexto

O projeto aborda o problema do descarte incorreto de lixo e da baixa reciclagem, que acontecem tanto pela falta de informação quanto pela falta de acesso à coleta seletiva, além da pouca valorização dos catadores. O objetivo é tornar a reciclagem mais simples e acessível no dia a dia, ajudando as pessoas a entenderem como descartar corretamente e valorizando quem já faz parte desse processo. A proposta se justifica pelo impacto ambiental e social do problema, já que ele afeta a cidade e o trabalho de muitas pessoas. O público-alvo envolve a população em geral, catadores e gestores públicos, que juntos fazem parte da solução.

## Problema

O problema está relacionado ao descarte incorreto de lixo e à baixa participação à reciclagem nas cidades, causados principalmente pela falta de informação da população e pela limitação da coleta seletiva em muitas regiões. Muitas pessoas não sabem como separar corretamente os lixos ou não têm acesso a um sistema eficiente de coleta, o que acaba prejudicando todo o processo. Além disso, os catadores, que são parte essencial da reciclagem, muitas vezes trabalham em condições pouco valorizadas. Esse cenário ocorre no contexto urbano, envolvendo a população, serviços públicos de limpeza e trabalhos de reciclagem já existentes, que nem sempre estão bem organizados.

## Objetivos

O objetivo geral deste trabalho é desenvolver um software capaz de ajudar a reduzir o descarte incorreto de lixo e melhorar a prática da reciclagem nas cidades, tornando esse processo mais simples e acessível para a população.

Como objetivos específicos, o trabalho busca: facilitar o acesso à informação sobre como separar corretamente os resíduos, ajudando as pessoas no cotidiano, melhorar a conexão entre população e serviços de coleta seletiva, tornando o processo mais eficiente, e compreender melhor os principais fatores que dificultam a reciclagem, para propor soluções que realmente funcionem na prática.

## Justificativa

A escolha desse tema se deve à sua importância no dia a dia das cidades, já que o descarte incorreto de lixo afeta o meio ambiente e o trabalho de diversas pessoas, como os catadores. Além disso, é um problema comum que muitas vezes acontece por falta de informação e dificuldade de acesso à coleta seletiva.

Os objetivos específicos foram definidos com foco em tornar a reciclagem mais simples e acessível, principalmente ajudando na falta de informação da população e na conexão com os serviços existentes. Esses pontos foram escolhidos porque têm grande impacto no funcionamento da reciclagem.

Para entender melhor o problema, foram considerados dados e pesquisas sobre a coleta seletiva no Brasil, que mostram dificuldades no acesso e na separação correta dos resíduos.

## Público-Alvo

A solução está inserida no contexto urbano, dentro da gestão de resíduos, envolvendo população, catadores e gestores públicos. A população, principal público-alvo, geralmente tem conhecimento básico sobre reciclagem, mas dificuldade em aplicar no dia a dia. A maioria tem acesso aos aparelhos eletrônicos, o que facilita o uso de soluções digitais simples. Já os catadores podem ter acesso mais limitado à tecnologia, enquanto os gestores públicos têm um papel mais estratégico na organização do sistema. Esses grupos são interdependentes: a população gera o lixo, os catadores atuam na reciclagem e os gestores organizam o processo.

# Product Discovery

## Etapa de Entendimento

**✳️✳️✳️ APRESENTE OS ARTEFATOS DA ETAPA  ✳️✳️✳️**

![Matriz CSD](images/MatrizCSD.jpg)
![Mapa Stakeholders](images/MapaStakeHolders.jpg)
![Highlight de pesquisa](images/HighlightPesquisa.jpg)

## Etapa de Definição

### Personas

**✳️✳️✳️ APRESENTE OS DIAGRAMAS DE PERSONAS ✳️✳️✳️**

![Persona 1](images/Persona1.jpg)
![Persona 2](images/Persona2.jpg)
![Persona 3](images/Persona3.jpg)

1. Maria Clara — Cidadã (Usuária final)

Objetivo: Descartar corretamente e com praticidade
Dores: Falta de informação clara e tempo
Ganhos: Facilidade, contribuição ambiental
Uso da solução: App simples, comunicação clara

2. João Silva — Catador (Operacional)

Objetivo: Aumentar renda com coleta reciclável
Dores: Renda instável, pouca valorização, falta de apoio
Ganhos: Previsibilidade, reconhecimento, mais oportunidades
Uso da solução: Ferramentas simples (rotas, pontos, pagamento)

3. Gustavo Moura — Gestor Público (Estratégico)

Objetivo: Reduzir custos e melhorar gestão de resíduos
Dores: Falta de dados, ineficiência, pressão por resultados
Ganhos: Eficiência, controle, transparência
Uso da solução: Dashboards, métricas e planejamento

> **Orientações**:
>
> - [Persona x Público-alvo](https://flammo.com.br/blog/persona-e-publico-alvo-qual-a-diferenca/)
> - [O que é persona?](https://resultadosdigitais.com.br/blog/persona-o-que-e/)
> - [Rock Content](https://rockcontent.com/blog/personas/)
> - [Criar personas (Hotmart)](https://blog.hotmart.com/pt-br/como-criar-persona-negocio/)

# Product Design

Nesse momento, vamos transformar os insights e validações obtidos em soluções tangíveis e utilizáveis. Essa fase envolve a definição de uma proposta de valor, detalhando a prioridade de cada ideia e a consequente criação de wireframes, mockups e protótipos de alta fidelidade, que detalham a interface e a experiência do usuário.

## Histórias de Usuários

Com base na análise das personas foram identificadas as seguintes histórias de usuários:

| EU COMO...`PERSONA` | QUERO/PRECISO ...`FUNCIONALIDADE`        | PARA ...`MOTIVO/VALOR`               |
| --------------------- | ------------------------------------------ | -------------------------------------- |
| Maria Clara  | Sistema de coleta eficiente | Melhorar a qualidade do meio ambiente  |
| João Silva    | Valorização em relação ao trabalho      | Melhorar a eficiência da coleta de lixo e garantir renda  |
| Gustavo Moura | Criar soluções que sejam eficientes para a cidade | Melhorar a qualidade e garantir reconhecimento profissional |



## Proposta de Valor

**✳️✳️✳️ APRESENTE O DIAGRAMA DA PROPOSTA DE VALOR PARA CADA PERSONA ✳️✳️✳️**

##### Proposta de valor para Persona (Maria Clara)

![Persona1_Proposta](images/proposta_1.jpeg)

##### Proposta de valor para Persona (João Silva)

![Persona2_Proposta](images/proposta_2.jpeg)

##### Proposta de valor para Persona (Maria Clara)

![Persona3_Proposta](images/proposta_3.jpeg)


## Projeto de Interface

Artefatos relacionados com a interface e a interacão do usuário na proposta de solução.

### Wireframes

Estes são os protótipos de telas do sistema.

**✳️✳️✳️ COLOQUE AQUI OS PROTÓTIPOS DE TELAS COM TÍTULO E DESCRIÇÃO ✳️✳️✳️**

##### TELA XPTO ⚠️ EXEMPLO ⚠️

Descrição para a tela Inicial

![Página_Inicial](images/Wireframe.jpg)

Descrição para a tela  Pontos de Coleta

![Página_Pontos](images/Wireframe(1).jpg)

Descrição para a tela  Calendário

![Página_Calendario](images/Wireframe(2).jpg)

Descrição para a tela  Educação Ambiental

![Página_Educacao](images/Wireframe(3).jpg)

### User Flow

**✳️✳️✳️ COLOQUE AQUI O DIAGRAMA DE FLUXO DE TELAS ✳️✳️✳️**

![Fluxo de Telas](images/USER_FLOW.jpg)


### Protótipo Interativo

**✳️✳️✳️ COLOQUE AQUI UM IFRAME COM SEU PROTÓTIPO INTERATIVO ✳️✳️✳️**

[Protótipo Interativo (MarvelApp)](https://marvelapp.com/prototype/35d96g5g/screen/98674384)



# Metodologia

Detalhes sobre a organização do grupo e o ferramental empregado.

## Ferramentas

Relação de ferramentas empregadas pelo grupo durante o projeto.

| Ambiente                    | Plataforma | Link de acesso                                     |
| --------------------------- | ---------- | -------------------------------------------------- |
| Processo de Design Thinking | Miro       | https://miro.com/welcomeonboard/Z0FtUzNXbGRzVCt3MEd5L2YzWmNRamFPeE1WUzhvVThvY3VXQWxwMDluemYwYVVyNGJCcGt4WFhJTWdrK2xyYzFjcjV4WS9FSFNjT1VOM1Rvc2VuYjBmSEltOUFGRlF5a1Zuay9uTnJQREgxSlcvQ2lQOElmL0JKY1BNbDhrVVlBd044SHFHaVlWYWk0d3NxeHNmeG9BPT0hdjE=?share_link_id=964897650617       |
| Repositório de código     | GitHub     | https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2026-1-ti1-0427100-g11-ausencia-de-coleta-seletiva      |
| Hospedagem do site          | Render     | https://site.render.com/XXXXXXX ⚠️ EXEMPLO ⚠️ |
| Protótipo Interativo       | MarvelApp  |https://marvelapp.com/prototype/35d96g5g/screen/98674384  |
|                             |            |                                                    |



## Gerenciamento do Projeto

Divisão de papéis no grupo e apresentação da estrutura da ferramenta de controle de tarefas (Kanban).

![Exemplo de Kanban](images/exemplo-kanban.png)

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> Nesta parte do documento, você deve apresentar  o processo de trabalho baseado nas metodologias ágeis, a divisão de papéis e tarefas, as ferramentas empregadas e como foi realizada a gestão de configuração do projeto via GitHub.
>
> Coloque detalhes sobre o processo de Design Thinking e a implementação do Framework Scrum seguido pelo grupo. O grupo poderá fazer uso de ferramentas on-line para acompanhar o andamento do projeto, a execução das tarefas e o status de desenvolvimento da solução.
>
> **Orientações**:
>
> - [Sobre Projects - GitHub Docs](https://docs.github.com/pt/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)
> - [Gestão de projetos com GitHub | balta.io](https://balta.io/blog/gestao-de-projetos-com-github)
> - [(460) GitHub Projects - YouTube](https://www.youtube.com/playlist?list=PLiO7XHcmTsldZR93nkTFmmWbCEVF_8F5H)
> - [11 Passos Essenciais para Implantar Scrum no seu Projeto](https://mindmaster.com.br/scrum-11-passos/)
> - [Scrum em 9 minutos](https://www.youtube.com/watch?v=XfvQWnRgxG0)

# Solução Implementada

Esta seção apresenta todos os detalhes da solução criada no projeto.

## Vídeo do Projeto

O vídeo a seguir traz uma apresentação do problema que a equipe está tratando e a proposta de solução. ⚠️ EXEMPLO ⚠️

[![Vídeo do projeto](images/video.png)](https://www.youtube.com/embed/70gGoFyGeqQ)

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> O video de apresentação é voltado para que o público externo possa conhecer a solução. O formato é livre, sendo importante que seja apresentado o problema e a solução numa linguagem descomplicada e direta.
>
> Inclua um link para o vídeo do projeto.

## Funcionalidades

Esta seção apresenta as funcionalidades da solução.Info

##### Funcionalidade 1 - Cadastro de Contatos ⚠️ EXEMPLO ⚠️

Permite a inclusão, leitura, alteração e exclusão de contatos para o sistema

* **Estrutura de dados:** [Contatos](#ti_ed_contatos)
* **Instruções de acesso:**
  * Abra o site e efetue o login
  * Acesse o menu principal e escolha a opção Cadastros
  * Em seguida, escolha a opção Contatos
* **Tela da funcionalidade**:

![Tela de Funcionalidade](images/exemplo-funcionalidade.png)

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> Apresente cada uma das funcionalidades que a aplicação fornece tanto para os usuários quanto aos administradores da solução.
>
> Inclua, para cada funcionalidade, itens como: (1) titulos e descrição da funcionalidade; (2) Estrutura de dados associada; (3) o detalhe sobre as instruções de acesso e uso.

## Estruturas de Dados

Descrição das estruturas de dados utilizadas na solução com exemplos no formato JSON.Info

##### Estrutura de Dados - Contatos   ⚠️ EXEMPLO ⚠️

Contatos da aplicação

```json
  {
    "id": 1,
    "nome": "Leanne Graham",
    "cidade": "Belo Horizonte",
    "categoria": "amigos",
    "email": "Sincere@april.biz",
    "telefone": "1-770-736-8031",
    "website": "hildegard.org"
  }
  
```

##### Estrutura de Dados - Usuários  ⚠️ EXEMPLO ⚠️

Registro dos usuários do sistema utilizados para login e para o perfil do sistema

```json
  {
    id: "eed55b91-45be-4f2c-81bc-7686135503f9",
    email: "admin@abc.com",
    id: "eed55b91-45be-4f2c-81bc-7686135503f9",
    login: "admin",
    nome: "Administrador do Sistema",
    senha: "123"
  }
```

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> Apresente as estruturas de dados utilizadas na solução tanto para dados utilizados na essência da aplicação quanto outras estruturas que foram criadas para algum tipo de configuração
>
> Nomeie a estrutura, coloque uma descrição sucinta e apresente um exemplo em formato JSON.
>
> **Orientações:**
>
> * [JSON Introduction](https://www.w3schools.com/js/js_json_intro.asp)
> * [Trabalhando com JSON - Aprendendo desenvolvimento web | MDN](https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Objects/JSON)

## Módulos e APIs

Esta seção apresenta os módulos e APIs utilizados na solução

**Images**:

* Unsplash - [https://unsplash.com/](https://unsplash.com/) ⚠️ EXEMPLO ⚠️

**Fonts:**

* Icons Font Face - [https://fontawesome.com/](https://fontawesome.com/) ⚠️ EXEMPLO ⚠️

**Scripts:**

* jQuery - [http://www.jquery.com/](http://www.jquery.com/) ⚠️ EXEMPLO ⚠️
* Bootstrap 4 - [http://getbootstrap.com/](http://getbootstrap.com/) ⚠️ EXEMPLO ⚠️

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> Apresente os módulos e APIs utilizados no desenvolvimento da solução. Inclua itens como: (1) Frameworks, bibliotecas, módulos, etc. utilizados no desenvolvimento da solução; (2) APIs utilizadas para acesso a dados, serviços, etc.

# Referências

As referências utilizadas no trabalho foram:

* SOBRENOME, Nome do autor. Título da obra. 8. ed. Cidade: Editora, 2000. 287 p ⚠️ EXEMPLO ⚠️

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> Inclua todas as referências (livros, artigos, sites, etc) utilizados no desenvolvimento do trabalho.
>
> **Orientações**:
>
> - [Formato ABNT](https://www.normastecnicas.com/abnt/trabalhos-academicos/referencias/)
> - [Referências Bibliográficas da ABNT](https://comunidade.rockcontent.com/referencia-bibliografica-abnt/)
