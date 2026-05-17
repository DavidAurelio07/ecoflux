const apiUrl = 'http://localhost:3000/calendariosColeta';
const form = document.querySelector(".calendario-form");
const select = document.querySelector("#regiao");
const resultado = document.querySelector(".calendario-result");

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const regiaoSelecionada = select.value;

    if (regiaoSelecionada === "") {

        resultado.innerHTML = `
            <h2>Selecione uma região.</h2>
        `;

        return;
    }

    try {

        const response = await fetch("http://localhost:3000/calendariosColeta");

        const dados = await response.json();

        const calendarioRegiao = dados.filter(function (item) {
            return item.regiao === regiaoSelecionada;
        });

        if (calendarioRegiao.length === 0) {

            resultado.innerHTML = `
                <h2>Nenhum calendário encontrado para ${regiaoSelecionada}.</h2>
            `;

            return;
        }

        let lista = "";

        calendarioRegiao.forEach(function (item) {

            lista += `
                <li>
                    <strong>${item.dia}</strong>
                </li>
            `;
        });

        resultado.innerHTML = `
            <h2>
                Calendário de Coleta - ${regiaoSelecionada}
            </h2>

            <ul>
                ${lista}
            </ul>
        `;

    } catch (erro) {

        console.error("Erro ao buscar dados:", erro);

        resultado.innerHTML = `
            <h2>Erro ao carregar os dados.</h2>
        `;
    }

});