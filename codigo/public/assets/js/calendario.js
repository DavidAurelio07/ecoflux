
const apiUrl = 'http://localhost:3000';
const form = document.querySelector(".calendario-form");
const select = document.querySelector("#regiao");
const resultado = document.querySelector(".calendario-result");

const materiais = {
  1: "Papel e Papelão",
  2: "Plástico",
  3: "Vidro",
  4: "Orgânicos",
  5: "Eletrônicos",
};

const icones = {
  "Papel e Papelão":      "📄",
  "Plástico":             "♻️",
  "Vidro":                "🍾",
  "Orgânicos":            "🌿",
  "Eletrônicos":          "💻",
};

function filtrarEmpresas(empresas, materiaisIds) {
  const nomesDosDia = materiaisIds.map((id) => materiais[id]).filter(Boolean);

  return empresas.filter((empresa) => {
    if (empresa.status !== "ativa") return false;

    return empresa.tiposResiduos.some((tipo) =>
      nomesDosDia.some((material) =>
        tipo.toLowerCase().includes(material.toLowerCase().split(" ")[0])
      )
    );
  });
}


function renderEmpresa(empresa) {
  return `
    <div class="empresa-card">
      <p class="empresa-nome">🏢 ${empresa.nomeFantasia}</p>
      <p>📞 ${empresa.telefone}</p>
      <p>✉️ ${empresa.email}</p>
      <p>🕐 ${empresa.horario}</p>
    </div>
  `;
}

function renderDia(item, empresas) {
  const nomesMateriais = item.materiaisIds.map((id) => materiais[id]).filter(Boolean);
  const empresasDoDia = filtrarEmpresas(empresas, item.materiaisIds);

  const badges = nomesMateriais
    .map((m) => `<span class="badge-material">${icones[m] || "🗑️"} ${m}</span>`)
    .join("");

  const empresasHtml =
    empresasDoDia.length > 0
      ? empresasDoDia.map(renderEmpresa).join("")
      : `<p class="sem-empresa">Nenhuma empresa cadastrada para estes materiais.</p>`;

  return `
    <div class="dia-coleta-card">
      <div class="dia-header">
        <h3>📅 ${item.dia}</h3>
        <div class="materiais-badges">${badges}</div>
      </div>
      <div class="empresas-lista">
        <p class="empresas-titulo">🏭 Empresas que atendem:</p>
        ${empresasHtml}
      </div>
    </div>
  `;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const regiaoSelecionada = select.value;

  if (!regiaoSelecionada) {
    resultado.innerHTML = `<h2>Selecione uma região.</h2>`;
    resultado.style.display = "block";
    return;
  }

  resultado.innerHTML = `<p>Carregando...</p>`;
  resultado.style.display = "block";

  try {
    const [resCalendario, resEmpresas] = await Promise.all([
      fetch(`${apiUrl}/calendariosColeta`),
      fetch(`${apiUrl}/empresas`),
    ]);

    const dadosCalendario = await resCalendario.json();
    const dadosEmpresas   = await resEmpresas.json();

    const calendarioRegiao = dadosCalendario.filter(
      (item) => item.regiao === regiaoSelecionada
    );

    if (calendarioRegiao.length === 0) {
      resultado.innerHTML = `
        <h2>Nenhum calendário encontrado para ${regiaoSelecionada}.</h2>
      `;
      return;
    }

    const diasHtml = calendarioRegiao
      .map((item) => renderDia(item, dadosEmpresas))
      .join("");

    resultado.innerHTML = `
      <h2>📍 Calendário de Coleta — ${regiaoSelecionada}</h2>
      <div class="dias-lista">
        ${diasHtml}
      </div>
    `;

    resultado.scrollIntoView({ behavior: "smooth", block: "start" });

  } catch (erro) {
    console.error("Erro ao buscar dados:", erro);
    resultado.innerHTML = `<h2>Erro ao carregar os dados. Verifique se a API está rodando.</h2>`;
  }
});
