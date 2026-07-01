const API_PONTOS = "http://localhost:3000/pontosColeta";

// Criar mapa (centro inicial: Belo Horizonte, ajusta automaticamente
// depois que os pontos reais forem carregados)
const mapa = L.map('eco-mapa').setView([-19.92, -43.94], 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapa);

// Lista lateral
const lista = document.getElementById("eco-lista");

// Guardar marcadores
const marcadores = {};

// Busca os pontos de coleta cadastrados (via cadastro-pontos-de-coleta)
// e plota cada um que já tem latitude/longitude no mapa e na lista lateral.
async function carregarPontos() {
    try {
        const resposta = await fetch(API_PONTOS);
        if (!resposta.ok) throw new Error();

        const todosPontos = await resposta.json();

        const pontosComCoordenadas = todosPontos.filter(p =>
            typeof p.latitude === "number" && typeof p.longitude === "number"
        );

        if (lista) lista.innerHTML = "";

        if (pontosComCoordenadas.length === 0) {
            if (lista) {
                lista.innerHTML = '<p class="eco-lista-vazia">Nenhum ponto de coleta cadastrado ainda.</p>';
            }
            return;
        }

        pontosComCoordenadas.forEach(ponto => plotarPonto(ponto));

        // Ajusta o zoom/centro do mapa pra enquadrar todos os pontos carregados
        const bounds = L.latLngBounds(
            pontosComCoordenadas.map(p => [p.latitude, p.longitude])
        );
        mapa.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });

    } catch (erro) {
        console.error("Erro ao carregar pontos de coleta:", erro);
        if (lista) {
            lista.innerHTML = '<p class="eco-lista-vazia">Não foi possível carregar os pontos de coleta. Verifique se o servidor está rodando.</p>';
        }
    }
}

function plotarPonto(ponto) {

    const enderecoCompleto = [ponto.endereco, ponto.bairro].filter(Boolean).join(" - ");

    // marcador
    const marcador = L.marker([ponto.latitude, ponto.longitude]).addTo(mapa);

    marcador.bindPopup(`
        <strong>${ponto.nome}</strong><br>
        ${enderecoCompleto}<br>
        ${(ponto.materiais || []).join(", ")}
    `);

    marcadores[ponto.id] = marcador;

    if (!lista) return;

    // item da lista
    const item = document.createElement("div");
    item.className = "eco-item";

    item.innerHTML = `
        <div class="eco-nome">${ponto.nome}</div>
        <div class="eco-endereco">${enderecoCompleto}</div>
    `;

    // clicar na lista → ir para a página de detalhe do ponto
    item.style.cursor = "pointer";
    item.addEventListener("click", () => {
        window.location.href = "../detalhe-pontos-de-coleta/?id=" + ponto.id;
    });

    lista.appendChild(item);
}

carregarPontos();