const api = "http://localhost:3000/solicitacoesColeta";

let idEditando = null;
let termoPesquisaAtual = "";

const form = document.querySelector(".form-servico");

document.addEventListener("DOMContentLoaded", () => {

    const modalDetalhes = document.getElementById("modalDetalhes");
    if (modalDetalhes) {
        modalDetalhes.addEventListener("click", (e) => {
            if (e.target === e.currentTarget) fecharModal();
        });
    }

    const ehEmpresa = usuarioCorrente.tipo === "empresa";
    const ehClienteOuAdmin = usuarioCorrente.tipo === "cliente" || usuarioCorrente.tipo === "administrador";

    // FORMULÁRIO DE SOLICITAÇÃO: só cliente/administrador podem ver e criar
    const secaoForm = document.getElementById("secao-form");
    if (secaoForm) secaoForm.style.display = ehClienteOuAdmin ? "" : "none";

    // LISTA ÚNICA (cliente vê só as suas, administrador vê todas)
    const secaoTabelaCliente = document.getElementById("secao-tabela-cliente");
    if (secaoTabelaCliente) secaoTabelaCliente.style.display = ehEmpresa ? "none" : "";

    // DUAS LISTAS DA EMPRESA (disponíveis para aceitar + já aceitos por ela)
    const secaoTabelaEmpresa = document.getElementById("secao-tabela-empresa");
    if (secaoTabelaEmpresa) secaoTabelaEmpresa.style.display = ehEmpresa ? "" : "none";

    // Pesquisa da lista do cliente/administrador
    const pesquisa = document.getElementById("pesquisa");
    if (pesquisa) {
        pesquisa.addEventListener("keyup", (e) => {
            termoPesquisaAtual = e.target.value;
            carregarSolicitacoes();
        });
    }

    // Pesquisa das listas da empresa
    const pesquisaEmpresa = document.getElementById("pesquisaEmpresa");
    if (pesquisaEmpresa) {
        pesquisaEmpresa.addEventListener("keyup", (e) => {
            termoPesquisaAtual = e.target.value;
            carregarSolicitacoes();
        });
    }

    carregarSolicitacoes();
});

function podeCriarSolicitacao() {
    return usuarioCorrente.tipo === "cliente" || usuarioCorrente.tipo === "administrador";
}

function podeEditarExcluir(item) {
    if (usuarioCorrente.tipo === "administrador") return true;
    return String(item.usuarioId) === String(usuarioCorrente.id);
}

function podeAceitarCancelar() {
    return usuarioCorrente.tipo === "empresa" || usuarioCorrente.tipo === "administrador";
}

// Quem pode finalizar um serviço "Em andamento": o cliente que solicitou,
// a empresa que aceitou, ou o administrador.
function podeFinalizar(item) {
    if (item.status !== "Em andamento") return false;
    if (usuarioCorrente.tipo === "administrador") return true;
    if (usuarioCorrente.tipo === "empresa") return item.empresa === usuarioCorrente.nome;
    if (usuarioCorrente.tipo === "cliente") return String(item.usuarioId) === String(usuarioCorrente.id);
    return false;
}

function gerarLinha(item) {

    const botoes = [];

    if (podeEditarExcluir(item)) {
        botoes.push(`<button class="btn-editar" onclick="editarSolicitacao('${item.id}')">Editar</button>`);
        botoes.push(`<button class="btn-excluir" onclick="excluirSolicitacao('${item.id}')">Excluir</button>`);
    }

    if (podeAceitarCancelar()) {
        if (item.status === "Disponível") {
            botoes.push(`<button class="btn-aceitar" onclick="aceitarServico('${item.id}')">Aceitar</button>`);
        } else if (item.status === "Em andamento") {
            botoes.push(`<button class="btn-cancelar" onclick="cancelarServico('${item.id}')">Cancelar</button>`);
        }
    }

    if (podeFinalizar(item)) {
        botoes.push(`<button class="btn-finalizar" onclick="finalizarServico('${item.id}')">Finalizar Serviço</button>`);
    }

    const botoesAcao = botoes.join("");

    return `
        <tr class="linha-clicavel" onclick="verDetalhes('${item.id}')">
            <td>${item.id}</td>
            <td>${item.nomeSolicitante}</td>
            <td>${item.bairro}</td>
            <td>${item.materiais ? item.materiais.join(", ") : "Não informado"}</td>
            <td class="status-${item.status.replace(" ", "-")}">${item.status}</td>
            <td>${item.empresa || "Sem nenhuma empresa"}</td>
            <td class="acoes" onclick="event.stopPropagation()">${botoesAcao}</td>
        </tr>
    `;
}

// Renderiza uma lista de solicitações dentro de um <tbody>, mostrando uma
// mensagem amigável quando não houver nenhum item.
function renderizarTabela(idTbody, lista, mensagemVazio) {
    const tbody = document.getElementById(idTbody);
    if (!tbody) return;

    tbody.innerHTML = lista.length
        ? lista.map(gerarLinha).join("")
        : `<tr><td colspan="7" class="linha-vazia">${mensagemVazio}</td></tr>`;
}

async function verDetalhes(id) {
    const resposta = await fetch(`${api}/${id}`);
    const item = await resposta.json();
    abrirModal(item);
}

if (form) {
    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (!podeCriarSolicitacao()) {
            alert("Você não tem permissão para criar solicitações.");
            return;
        }

        const nome      = document.getElementById("fnome").value;
        const telefone  = document.getElementById("ftelefone").value;
        const endereco  = document.getElementById("fendereco").value;
        const bairro    = document.getElementById("fbairro").value;
        const quantidade = document.getElementById("fquantidade").value;
        const data      = document.getElementById("fdata").value;
        const descricao = document.getElementById("fdescricao").value;

        const materiais = [];
        if (document.getElementById("vidro").checked)     materiais.push("Vidro");
        if (document.getElementById("plastico").checked)  materiais.push("Plástico");
        if (document.getElementById("papel").checked)     materiais.push("Papel");
        if (document.getElementById("metal").checked)     materiais.push("Metal");
        if (document.getElementById("eletronico").checked) materiais.push("Eletrônico");

        const novaSolicitacao = {
            usuarioId:      usuarioCorrente.id,
            nomeSolicitante: nome,
            telefone,
            endereco,
            bairro,
            quantidade,
            dataSolicitada: data,
            descricao,
            materiais,
            status:  "Disponível",
            empresa: "Nenhuma"
        };

        if (idEditando === null) {
            await fetch(api, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(novaSolicitacao)
            });
            alert("Solicitação cadastrada com sucesso!");
        } else {
            await fetch(`${api}/${idEditando}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(novaSolicitacao)
            });
            alert("Solicitação atualizada!");
            idEditando = null;
        }

        form.reset();
        carregarSolicitacoes();
    });
}

// Carrega e distribui as solicitações de acordo com o tipo de usuário logado:
// - cliente: só as solicitações que ele mesmo abriu
// - administrador: todas as solicitações, em uma lista só
// - empresa: duas listas -> chamados disponíveis (ninguém aceitou ainda)
//   e serviços que essa empresa já aceitou
async function carregarSolicitacoes() {

    const resposta = await fetch(api);
    const todos    = await resposta.json();

    const termo = termoPesquisaAtual.toLowerCase();
    const bateComPesquisa = item =>
        !termo ||
        item.nomeSolicitante.toLowerCase().includes(termo) ||
        item.bairro.toLowerCase().includes(termo);

    if (usuarioCorrente.tipo === "empresa") {

        const disponiveis = todos.filter(item =>
            item.status === "Disponível" && bateComPesquisa(item)
        );

        const aceitos = todos.filter(item =>
            (item.status === "Em andamento" || item.status === "Concluído") &&
            item.empresa === usuarioCorrente.nome &&
            bateComPesquisa(item)
        );

        renderizarTabela("listaDisponiveis", disponiveis, "Nenhum chamado disponível no momento.");
        renderizarTabela("listaAceitos", aceitos, "Sua empresa ainda não aceitou nenhum serviço.");

    } else {

        let dados = (usuarioCorrente.tipo === "administrador")
            ? todos
            : todos.filter(item => String(item.usuarioId) === String(usuarioCorrente.id));

        dados = dados.filter(bateComPesquisa);

        renderizarTabela("listaSolicitacoes", dados, "Nenhuma solicitação encontrada.");
    }
}

async function excluirSolicitacao(id) {
    const resposta = await fetch(`${api}/${id}`);
    const item     = await resposta.json();

    if (!podeEditarExcluir(item)) {
        alert("Você não tem permissão para excluir esta solicitação.");
        return;
    }

    if (confirm("Deseja excluir esta solicitação?")) {
        await fetch(`${api}/${id}`, { method: "DELETE" });
        carregarSolicitacoes();
    }
}

async function editarSolicitacao(id) {
    const resposta = await fetch(`${api}/${id}`);
    const item     = await resposta.json();

    if (!podeEditarExcluir(item)) {
        alert("Você não tem permissão para editar esta solicitação.");
        return;
    }

    idEditando = id;

    document.getElementById("fnome").value      = item.nomeSolicitante;
    document.getElementById("ftelefone").value  = item.telefone;
    document.getElementById("fendereco").value  = item.endereco;
    document.getElementById("fbairro").value    = item.bairro;
    document.getElementById("fquantidade").value = item.quantidade;
    document.getElementById("fdata").value      = item.dataSolicitada;
    document.getElementById("fdescricao").value = item.descricao;

    document.getElementById("vidro").checked     = item.materiais.includes("Vidro");
    document.getElementById("plastico").checked  = item.materiais.includes("Plástico");
    document.getElementById("papel").checked     = item.materiais.includes("Papel");
    document.getElementById("metal").checked     = item.materiais.includes("Metal");
    document.getElementById("eletronico").checked = item.materiais.includes("Eletrônico");
}

// Empresa aceita um chamado: ele sai da lista de "Disponíveis" e passa
// automaticamente para a lista de "Já Aceitos" (e o cliente já vê o nome
// da empresa na próxima vez que a lista dele for carregada).
async function aceitarServico(id) {
    if (!podeAceitarCancelar()) {
        alert("Apenas empresas podem aceitar solicitações.");
        return;
    }

    const resposta = await fetch(`${api}/${id}`);
    const item     = await resposta.json();

    if (item.status === "Em andamento") {
        alert("Este chamado já foi aceito por outra empresa.");
        carregarSolicitacoes();
        return;
    }

    item.status  = "Em andamento";
    item.empresa = usuarioCorrente.nome;

    await fetch(`${api}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    });

    carregarSolicitacoes();
}

// Cancela a aceitação: o serviço volta a ficar "Disponível" e some da
// lista de "Já Aceitos" da empresa, voltando a aparecer para todas.
async function cancelarServico(id) {
    if (!podeAceitarCancelar()) {
        alert("Você não tem permissão para cancelar esta solicitação.");
        return;
    }

    const resposta = await fetch(`${api}/${id}`);
    const item     = await resposta.json();

    item.status  = "Disponível";
    item.empresa = "Nenhuma";

    await fetch(`${api}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    });

    carregarSolicitacoes();
}

// Marca o serviço como "Concluído". Disponível para o cliente que pediu,
// para a empresa que aceitou, ou para o administrador.
async function finalizarServico(id) {
    const resposta = await fetch(`${api}/${id}`);
    const item     = await resposta.json();

    if (!podeFinalizar(item)) {
        alert("Você não tem permissão para finalizar este serviço.");
        return;
    }

    if (!confirm("Confirma que este serviço foi concluído?")) return;

    item.status = "Concluído";

    await fetch(`${api}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    });

    carregarSolicitacoes();
}

function abrirModal(item) {
    document.getElementById("modalDetalhes").style.display = "flex";
    document.getElementById("detalheNome").innerText       = item.nomeSolicitante;
    document.getElementById("detalheTelefone").innerText   = item.telefone;
    document.getElementById("detalheEndereco").innerText   = item.endereco;
    document.getElementById("detalheBairro").innerText     = item.bairro;
    document.getElementById("detalheQuantidade").innerText = item.quantidade;
    document.getElementById("detalheData").innerText       = item.dataSolicitada;
    document.getElementById("detalheMateriais").innerText  = (item.materiais || []).join(", ");
    document.getElementById("detalheDescricao").innerText  = item.descricao;
    document.getElementById("detalheStatus").innerText     = item.status;
    document.getElementById("detalheEmpresa").innerText    = item.empresa || "Nenhuma empresa";
}

function fecharModal() {
    document.getElementById("modalDetalhes").style.display = "none";
}