const api = "http://localhost:3000/solicitacoesColeta";

let idEditando = null;

const form = document.querySelector(".form-servico");

document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("modalDetalhes")
        .addEventListener("click", (e) => {
            if (e.target === e.currentTarget) fecharModal();
        });

    const tipo = usuarioCorrente.tipo;

    const secaoForm    = document.getElementById("secao-form");
    const secaoCliente = document.getElementById("secao-tabela-cliente");
    const secaoEmpresa = document.getElementById("secao-tabela-empresa");

    if (tipo === "empresa") {
        if (secaoForm)    secaoForm.style.display    = "none";
        if (secaoCliente) secaoCliente.style.display = "none";
        if (secaoEmpresa) secaoEmpresa.style.display = "";
    } else {
        if (secaoForm)    secaoForm.style.display    = "";
        if (secaoCliente) secaoCliente.style.display = "";
        if (secaoEmpresa) secaoEmpresa.style.display = "none";
    }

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

function gerarLinha(item) {

    const botoesAcao = `
        ${podeEditarExcluir(item) ? `
            <button class="btn-editar" onclick="editarSolicitacao('${item.id}')">Editar</button>
            <button class="btn-excluir" onclick="excluirSolicitacao('${item.id}')">Excluir</button>
        ` : ""}
        ${podeAceitarCancelar() ? (() => {
            if (item.status === "Disponível")
                return `<button class="btn-aceitar" onclick="aceitarServico('${item.id}')">Aceitar</button>`;
            if (item.status === "Em andamento")
                return `
                    <button class="btn-concluir" onclick="concluirServico('${item.id}')">Concluir</button>
                    <button class="btn-cancelar" onclick="cancelarServico('${item.id}')">Cancelar</button>
                `;
            return '';
        })() : ""}
    `;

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

async function carregarSolicitacoes() {

    const resposta = await fetch(api);
    const todos    = await resposta.json();

    if (usuarioCorrente.tipo === "empresa") {

        const listaDisp  = document.getElementById("listaDisponiveis");
        const listaAceit = document.getElementById("listaAceitos");

        listaDisp.innerHTML  = "";
        listaAceit.innerHTML = "";

        todos.filter(i => i.status === "Disponível")
             .forEach(i => { listaDisp.innerHTML += gerarLinha(i); });

        todos.filter(i => i.empresa === usuarioCorrente.nome)
             .forEach(i => { listaAceit.innerHTML += gerarLinha(i); });

    } else {

        const dados  = usuarioCorrente.tipo === "administrador"
            ? todos
            : todos.filter(i => String(i.usuarioId) === String(usuarioCorrente.id));

        const tabela = document.getElementById("listaSolicitacoes");
        tabela.innerHTML = "";
        dados.forEach(i => { tabela.innerHTML += gerarLinha(i); });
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

async function aceitarServico(id) {
    if (!podeAceitarCancelar()) {
        alert("Apenas empresas podem aceitar solicitações.");
        return;
    }

    const resposta = await fetch(`${api}/${id}`);
    const item     = await resposta.json();

    item.status  = "Em andamento";
    item.empresa = usuarioCorrente.nome;

    await fetch(`${api}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    });

    carregarSolicitacoes();
}

async function concluirServico(id) {
    if (!podeAceitarCancelar()) {
        alert("Você não tem permissão para concluir esta solicitação.");
        return;
    }

    const resposta = await fetch(`${api}/${id}`);
    const item = await resposta.json();

    item.status = "Concluído";

    await fetch(`${api}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    });

    carregarSolicitacoes();
}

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

document.getElementById("pesquisa").addEventListener("keyup", async (e) => {
    const valor = e.target.value.toLowerCase();
    const resposta = await fetch(api);
    const dados    = await resposta.json();

    const filtrados = dados.filter(item =>
        item.nomeSolicitante.toLowerCase().includes(valor) ||
        item.bairro.toLowerCase().includes(valor)
    );

    const tabela = document.getElementById("listaSolicitacoes");
    tabela.innerHTML = "";
    filtrados.forEach(item => { tabela.innerHTML += gerarLinha(item); });
});

function abrirModal(item) {
    document.getElementById("modalDetalhes").style.display = "flex";
    document.getElementById("detalheNome").innerText       = item.nomeSolicitante;
    document.getElementById("detalheTelefone").innerText   = item.telefone;
    document.getElementById("detalheEndereco").innerText   = item.endereco;
    document.getElementById("detalheBairro").innerText     = item.bairro;
    document.getElementById("detalheQuantidade").innerText = item.quantidade;
    document.getElementById("detalheData").innerText       = item.dataSolicitada;
    document.getElementById("detalheMateriais").innerText  = item.materiais.join(", ");
    document.getElementById("detalheDescricao").innerText  = item.descricao;
    document.getElementById("detalheStatus").innerText     = item.status;
    document.getElementById("detalheEmpresa").innerText    = item.empresa || "Nenhuma empresa";
}

function fecharModal() {
    document.getElementById("modalDetalhes").style.display = "none";
}

carregarSolicitacoes();