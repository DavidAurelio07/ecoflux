const api = "http://localhost:3000/solicitacoesColeta";
let idEditando = null;
const form = document.querySelector(".form-servico");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome= document.getElementById("fnome").value; 
    const telefone =  document.getElementById("ftelefone").value;
    const endereco = document.getElementById("fendereco").value;
    const bairro = document.getElementById("fbairro").value;
    const quantidade = document.getElementById("fquantidade").value;
    const data = document.getElementById("fdata").value;
    const descricao = document.getElementById("fdescricao").value;

    const materiais = [];

    if (document.getElementById("vidro").checked){
        materiais.push("Vidro");
    }if (document.getElementById("plastico").checked){
        materiais.push("Plastico");
    }if (document.getElementById("papel").checked){
        materiais.push("Papel");
    }if (document.getElementById("metal").checked){
        materiais.push("Metal");
    }if (document.getElementById("eletronico").checked){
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
        status: "Pendente"
    };

    if(idEditando === null){

    await fetch(api, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(novaSolicitacao)

    });

} else {

    await fetch(`${api}/${idEditando}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(novaSolicitacao)

    });

    idEditando = null;
}

    alert("Solicitação cadastrada com sucesso!");
    form.reset();
    carregarSolicitacoes();

});

async function carregarSolicitacoes() {

    const resposta = await fetch(api);

    const dados = await resposta.json();

    const tabela = document.getElementById("listaSolicitacoes");

    tabela.innerHTML = "";

    dados.forEach(item => {

        tabela.innerHTML += `
            <tr>
                <td>${item.id}</td>
                <td>${item.nomeSolicitante}</td>
                <td>${item.bairro}</td>

                <td>
                    ${item.materiais
                        ? item.materiais.join(", ")
                        : "Não informado"}
                </td>

                <td>${item.status}</td>

                <td>

                    <button onclick="editarSolicitacao(${item.id})">
                        Editar
                    </button>

                    <button onclick="excluirSolicitacao(${item.id})">
                        Excluir
                    </button>

                </td>

            </tr>
        `;

    });

}
async function excluirSolicitacao(id) {

    const confirmar = confirm("Deseja excluir esta solicitação?");

    if(confirmar){

        await fetch(`${api}/${id}`, {
            method: "DELETE"
        });

        carregarSolicitacoes();
    }
}


async function editarSolicitacao(id) {

    const resposta = await fetch(`${api}/${id}`);

    const item = await resposta.json();

    idEditando = id;

    document.getElementById("fnome").value = item.nomeSolicitante;
    document.getElementById("ftelefone").value = item.telefone;
    document.getElementById("fendereco").value = item.endereco;
    document.getElementById("fbairro").value = item.bairro;
    document.getElementById("fquantidade").value = item.quantidade;
    document.getElementById("fdata").value = item.dataSolicitada;
    document.getElementById("fdescricao").value = item.descricao;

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

carregarSolicitacoes();

