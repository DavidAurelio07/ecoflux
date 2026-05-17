const api = "http://localhost:3000/solicitacoesColeta";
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

    await fetch(api, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(novaSolicitacao)
    });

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
                <td>${item.nomeSolicitante}</td>
                <td>${item.bairro}</td>

                <td>
                    ${item.materiais 
                        ? item.materiais.join(", ")
                        : "Não informado"}
                </td>

                <td>${item.status}</td>
            </tr>
        `;

    });

}

carregarSolicitacoes();

