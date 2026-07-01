const API_PONTOS = "http://localhost:3000/pontosColeta";

async function carregarDetalhe() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
        renderizarErro("Nenhum ponto selecionado. <a href='../mapa-coleta/'>Voltar ao mapa</a>");
        return;
    }

    try {
        const resposta = await fetch(`${API_PONTOS}/${id}`);
        if (!resposta.ok) throw new Error();
        const ponto = await resposta.json();
        renderizarPonto(ponto);
    } catch {
        renderizarErro("Não foi possível carregar os dados do ponto. Verifique se o servidor está rodando.");
    }
}

function renderizarPonto(ponto) {
    const tipoLabel = ponto.tipo === "reciclagem" ? "♻ Reciclagem" : "🗑 Lixo Comum";

    const materiaisHtml = (ponto.materiais || []).length > 0
        ? (ponto.materiais).map(m => `<li>${m}</li>`).join("")
        : "<li>Não informado</li>";

    const enderecoCompleto = [ponto.endereco, ponto.bairro, ponto.cidade]
        .filter(Boolean).join(" - ");

    document.querySelector(".eco-card").innerHTML = `
        <div class="eco-topo">
            <h2>${ponto.nome}</h2>
            <span class="eco-tag">${tipoLabel}</span>
        </div>

        <div class="eco-info">
            <h3>📍 Endereço</h3>
            <p>${enderecoCompleto || "Não informado"}</p>
        </div>

        <div class="eco-info">
            <h3>🕒 Horário de Funcionamento</h3>
            <p>${ponto.horario || "Não informado"}</p>
        </div>

        <div class="eco-info">
            <h3>♻ Materiais Aceitos</h3>
            <ul>${materiaisHtml}</ul>
        </div>

        <div class="eco-info">
            <h3>📝 Descrição</h3>
            <p>${ponto.descricao || "Sem descrição."}</p>
        </div>
    `;

    document.title = `EcoFlux - ${ponto.nome}`;
}

function renderizarErro(msg) {
    document.querySelector(".eco-card").innerHTML = `<p style="color:#e03131;padding:24px;">${msg}</p>`;
}

window.addEventListener("load", carregarDetalhe);