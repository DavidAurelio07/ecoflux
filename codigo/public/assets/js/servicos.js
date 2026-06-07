const api = "http://localhost:3000/solicitacoesColeta";

let idEditando = null;

const form = document.querySelector(".form-servico");


// FECHAR MODAL AO CLICAR FORA
document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("modalDetalhes")
        .addEventListener("click", (e) => {

            if (e.target === e.currentTarget) {
                fecharModal();
            }

        });

});


// GERAR LINHA DA TABELA
function gerarLinha(item) {

    return `

        <tr class="linha-clicavel"
            onclick="verDetalhes(${item.id})">

            <td>${item.id}</td>

            <td>${item.nomeSolicitante}</td>

            <td>${item.bairro}</td>

            <td>
                ${item.materiais
                    ? item.materiais.join(", ")
                    : "Não informado"}
            </td>

            <td class="status-${item.status.replace(" ", "-")}">
                ${item.status}
            </td>

            <td>
                ${item.empresa || "Sem nenhuma empresa"}
            </td>

            <td class="acoes"
                onclick="event.stopPropagation()">

                <button
                    class="btn-editar"
                    onclick="editarSolicitacao(${item.id})">
                    Editar
                </button>

                <button
                    class="btn-excluir"
                    onclick="excluirSolicitacao(${item.id})">
                    Excluir
                </button>

                ${
                    item.status !== "Em andamento"
                    ? `
                        <button
                            class="btn-aceitar"
                            onclick="aceitarServico(${item.id})">
                            Aceitar
                        </button>
                    `
                    : `
                        <button
                            class="btn-cancelar"
                            onclick="cancelarServico(${item.id})">
                            Cancelar
                        </button>
                    `
                }

            </td>

        </tr>

    `;
}


// VER DETALHES
async function verDetalhes(id) {

    const resposta = await fetch(`${api}/${id}`);

    const item = await resposta.json();

    abrirModal(item);

}


// SUBMIT FORM
form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const nome = document.getElementById("fnome").value;

    const telefone = document.getElementById("ftelefone").value;

    const endereco = document.getElementById("fendereco").value;

    const bairro = document.getElementById("fbairro").value;

    const quantidade = document.getElementById("fquantidade").value;

    const data = document.getElementById("fdata").value;

    const descricao = document.getElementById("fdescricao").value;


    // MATERIAIS
    const materiais = [];

    if (document.getElementById("vidro").checked) {
        materiais.push("Vidro");
    }

    if (document.getElementById("plastico").checked) {
        materiais.push("Plástico");
    }

    if (document.getElementById("papel").checked) {
        materiais.push("Papel");
    }

    if (document.getElementById("metal").checked) {
        materiais.push("Metal");
    }

    if (document.getElementById("eletronico").checked) {
        materiais.push("Eletrônico");
    }


    const novaSolicitacao = {

        nomeSolicitante: nome,

        telefone,

        endereco,

        bairro,

        quantidade,

        dataSolicitada: data,

        descricao,

        materiais,

        status: "Disponível",

        empresa: "Nenhuma"

    };


    // CADASTRAR
    if (idEditando === null) {

        await fetch(api, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(novaSolicitacao)

        });

        alert("Solicitação cadastrada com sucesso!");

    }

    // EDITAR
    else {

        await fetch(`${api}/${idEditando}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(novaSolicitacao)

        });

        alert("Solicitação atualizada!");

        idEditando = null;

    }

    form.reset();

    carregarSolicitacoes();

});


// CARREGAR SOLICITAÇÕES
async function carregarSolicitacoes() {

    const resposta = await fetch(api);

    const dados = await resposta.json();

    const tabela = document.getElementById("listaSolicitacoes");

    tabela.innerHTML = "";

    dados.forEach(item => {

        tabela.innerHTML += gerarLinha(item);

    });

}


// EXCLUIR
async function excluirSolicitacao(id) {

    const confirmar = confirm(
        "Deseja excluir esta solicitação?"
    );

    if (confirmar) {

        await fetch(`${api}/${id}`, {

            method: "DELETE"

        });

        carregarSolicitacoes();

    }

}


// EDITAR
async function editarSolicitacao(id) {

    const resposta = await fetch(`${api}/${id}`);

    const item = await resposta.json();

    idEditando = id;


    document.getElementById("fnome").value =
        item.nomeSolicitante;

    document.getElementById("ftelefone").value =
        item.telefone;

    document.getElementById("fendereco").value =
        item.endereco;

    document.getElementById("fbairro").value =
        item.bairro;

    document.getElementById("fquantidade").value =
        item.quantidade;

    document.getElementById("fdata").value =
        item.dataSolicitada;

    document.getElementById("fdescricao").value =
        item.descricao;


    document.getElementById("vidro").checked =
        item.materiais.includes("Vidro");

    document.getElementById("plastico").checked =
        item.materiais.includes("Plástico");

    document.getElementById("papel").checked =
        item.materiais.includes("Papel");

    document.getElementById("metal").checked =
        item.materiais.includes("Metal");

    document.getElementById("eletronico").checked =
        item.materiais.includes("Eletrônico");

}


// ACEITAR SERVIÇO
async function aceitarServico(id) {

    const resposta = await fetch(`${api}/${id}`);

    const item = await resposta.json();

    item.status = "Em andamento";

    item.empresa = "Eco Reciclagem";


    await fetch(`${api}/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(item)

    });

    carregarSolicitacoes();

}


// CANCELAR SERVIÇO
async function cancelarServico(id) {

    const resposta = await fetch(`${api}/${id}`);

    const item = await resposta.json();

    item.status = "Disponível";

    item.empresa = "Nenhuma";


    await fetch(`${api}/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(item)

    });

    carregarSolicitacoes();

}


// PESQUISA
document
    .getElementById("pesquisa")
    .addEventListener("keyup", async (e) => {

        const valor = e.target.value.toLowerCase();

        const resposta = await fetch(api);

        const dados = await resposta.json();


        const filtrados = dados.filter(item =>

            item.nomeSolicitante
                .toLowerCase()
                .includes(valor)

            ||

            item.bairro
                .toLowerCase()
                .includes(valor)

        );


        const tabela = document.getElementById("listaSolicitacoes");

        tabela.innerHTML = "";


        filtrados.forEach(item => {

            tabela.innerHTML += gerarLinha(item);

        });

    });


// ABRIR MODAL
function abrirModal(item) {

    document.getElementById("modalDetalhes")
        .style.display = "flex";


    document.getElementById("detalheNome")
        .innerText = item.nomeSolicitante;

    document.getElementById("detalheTelefone")
        .innerText = item.telefone;

    document.getElementById("detalheEndereco")
        .innerText = item.endereco;

    document.getElementById("detalheBairro")
        .innerText = item.bairro;

    document.getElementById("detalheQuantidade")
        .innerText = item.quantidade;

    document.getElementById("detalheData")
        .innerText = item.dataSolicitada;

    document.getElementById("detalheMateriais")
        .innerText = item.materiais.join(", ");

    document.getElementById("detalheDescricao")
        .innerText = item.descricao;

    document.getElementById("detalheStatus")
        .innerText = item.status;

    document.getElementById("detalheEmpresa")
        .innerText = item.empresa || "Nenhuma empresa";

}


// FECHAR MODAL
function fecharModal() {

    document.getElementById("modalDetalhes")
        .style.display = "none";

}


// INICIAR
carregarSolicitacoes();