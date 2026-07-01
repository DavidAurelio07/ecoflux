const api = "http://localhost:3000/solicitacoesColeta";

let idEditando = null;

const form = document.querySelector(".form-servico");

document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("modalDetalhes")
        .addEventListener("click", (e) => {
            if (e.target === e.currentTarget) fecharModal();
        });

    const secaoForm = document.getElementById("secao-form");
    if (secaoForm) {
        secaoForm.style.display =
            (usuarioCorrente.tipo === "cliente" || usuarioCorrente.tipo === "administrador")
            ? "" : "none";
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
        ${podeAceitarCancelar() ? (
            item.status !== "Em andamento"
            ? `<button class="btn-aceitar" onclick="aceitarServico('${item.id}')">Aceitar</button>`
            : `<button class="btn-cancelar" onclick="cancelarServico('${item.id}')">Cancelar</button>`
        ) : ""}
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

    let dados;

    if (usuarioCorrente.tipo === "administrador") {
        dados = todos;
    } else if (usuarioCorrente.tipo === "empresa") {
        dados = todos.filter(item =>
            item.status === "Disponível" ||
            item.empresa === usuarioCorrente.nome
        );
    } else {
        dados = todos.filter(item =>
            String(item.usuarioId) === String(usuarioCorrente.id)
        );
    }

    const tabela = document.getElementById("listaSolicitacoes");
    tabela.innerHTML = "";
    dados.forEach(item => { tabela.innerHTML += gerarLinha(item); });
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