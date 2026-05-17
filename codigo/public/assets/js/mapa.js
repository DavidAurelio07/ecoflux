const dados = {
  pontosColeta: [
    {
      id: 1,
      nome: "Ecoponto Savassi",
      tipo: "reciclagem",
      lat: -19.936,
      lng: -43.934,
      endereco: "Rua Pernambuco, 1000 - Savassi",
      horario: "Seg-Sex: 8h-18h | Sáb: 8h-12h"
    },
    {
      id: 2,
      nome: "Ponto de Coleta Pampulha",
      tipo: "lixo_comum",
      lat: -19.865,
      lng: -43.971,
      endereco: "Av. Otacílio Negrão de Lima, 5000 - Pampulha",
      horario: "Seg-Dom: 6h-20h"
    },
    {
      id: 3,
      nome: "Centro de Reciclagem Centro",
      tipo: "reciclagem",
      lat: -19.919,
      lng: -43.938,
      endereco: "Av. Afonso Pena, 1500 - Centro",
      horario: "Seg-Sex: 7h-19h"
    },
    {
      id: 4,
      nome: "Ecoponto Barreiro",
      tipo: "reciclagem",
      lat: -20.017,
      lng: -44.004,
      endereco: "Av. Tito Fulgêncio, 800 - Barreiro",
      horario: "Seg-Sáb: 8h-17h"
    }
  ]
};

// Criar mapa
const mapa = L.map('eco-mapa').setView([-19.92, -43.94], 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapa);

// Lista lateral
const lista = document.getElementById("eco-lista");

// Guardar marcadores
const marcadores = {};

// Criar pontos + lista
dados.pontosColeta.forEach(ponto => {

  // marcador
  const marcador = L.marker([ponto.lat, ponto.lng]).addTo(mapa);

  marcador.bindPopup(`
    <strong>${ponto.nome}</strong><br>
    ${ponto.endereco}<br>
    ${ponto.horario}
  `);

  marcadores[ponto.id] = marcador;

  // item da lista
  const item = document.createElement("div");
  item.className = "eco-item";

  item.innerHTML = `
    <div class="eco-nome">${ponto.nome}</div>
    <div class="eco-endereco">${ponto.endereco}</div>
  `;

  // clicar na lista → ir no mapa
  item.addEventListener("click", () => {
    mapa.setView([ponto.lat, ponto.lng], 15);
    marcador.openPopup();
  });

  lista.appendChild(item);
});