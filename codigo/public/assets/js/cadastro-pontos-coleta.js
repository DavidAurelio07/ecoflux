const api = "http://localhost:3000/pontosColeta";
let pontos = [];
let idSelecionado = null;

window.onload = async function () {
  await carregarDados();
  atualizarTabela();

  const cepInput = document.getElementById("cep");
  if (cepInput) {
    cepInput.addEventListener("input", () => {
      let v = cepInput.value.replace(/\D/g, "").slice(0, 8);
      if (v.length > 5) v = v.slice(0, 5) + "-" + v.slice(5);
      cepInput.value = v;
    });
  }

  const btnCep = document.getElementById("btn-buscar-cep-ponto");
  if (btnCep) btnCep.addEventListener("click", buscarCepPonto);
};

// Busca o CEP no ViaCEP e preenche Rua/Bairro/Cidade/Estado automaticamente
async function buscarCepPonto() {
  const cepInput = document.getElementById("cep");
  const cep = cepInput.value.replace(/\D/g, "");

  if (cep.length !== 8) {
    mostrarMensagem("Digite um CEP válido com 8 dígitos.", "erro");
    return;
  }

  const btn = document.getElementById("btn-buscar-cep-ponto");
  const textoOriginal = btn.textContent;
  btn.textContent = "...";
  btn.disabled = true;

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const dados = await resposta.json();
    if (dados.erro) throw new Error();

    document.getElementById("rua").value    = dados.logradouro || "";
    document.getElementById("bairro").value = dados.bairro     || "";
    document.getElementById("cidade").value = dados.localidade || "";
    document.getElementById("estado").value = dados.uf         || "";
    document.getElementById("numero").focus();

    mostrarMensagem("CEP encontrado!");
  } catch {
    mostrarMensagem("CEP não encontrado.", "erro");
  } finally {
    btn.textContent = textoOriginal;
    btn.disabled = false;
  }
}

// Converte o endereço real em latitude/longitude para o ponto poder
// ser exibido no mapa. Tenta o endereço completo primeiro e vai
// "afrouxando" a busca (sem número, depois só cidade) até achar algo.
async function geocodificarEndereco(dados) {
  const tentativas = [
    `${dados.rua}, ${dados.numero}, ${dados.bairro}, ${dados.cidade}, ${dados.estado}, Brasil`,
    `${dados.rua}, ${dados.bairro}, ${dados.cidade}, ${dados.estado}, Brasil`,
    `${dados.cidade}, ${dados.estado}, Brasil`
  ];

  for (const enderecoTentativa of tentativas) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(enderecoTentativa)}`;
      const resposta = await fetch(url);
      if (!resposta.ok) continue;

      const resultados = await resposta.json();
      if (resultados.length > 0) {
        return {
          latitude:  parseFloat(resultados[0].lat),
          longitude: parseFloat(resultados[0].lon)
        };
      }
    } catch {
      // tenta a próxima variação, mais genérica, do endereço
    }
  }

  return null;
}

async function carregarDados() {
  try {
    const resposta = await fetch(api);
    if (!resposta.ok) throw new Error();
    const todosPontos = await resposta.json();

    pontos = (usuarioCorrente.tipo === 'administrador')
      ? todosPontos
      : todosPontos.filter(p => String(p.usuarioId) === String(usuarioCorrente.id));
  } catch {
    mostrarMensagem("Não foi possível conectar ao servidor. Verifique se o json-server está rodando.", "erro");
    pontos = [];
  }
}

function lerFormulario() {
  const rua    = document.getElementById("rua").value.trim();
  const numero = document.getElementById("numero").value.trim();

  return {
    nome:      document.getElementById("nome").value.trim(),
    cep:       document.getElementById("cep").value.trim(),
    rua,
    numero,
    endereco:  numero ? `${rua}, ${numero}` : rua,
    bairro:    document.getElementById("bairro").value.trim(),
    cidade:    document.getElementById("cidade").value.trim(),
    estado:    document.getElementById("estado").value,
    descricao: document.getElementById("descricao").value.trim(),
    materiais: lerCheckboxes()
  };
}

function lerCheckboxes() {
  const materiais = [];
  document.querySelectorAll(".mat-check:checked").forEach(cb => materiais.push(cb.value));
  return materiais;
}

function preencherFormulario(ponto) {
  document.getElementById("nome").value      = ponto.nome      || "";
  document.getElementById("cep").value       = ponto.cep       || "";
  document.getElementById("rua").value       = ponto.rua       || "";
  document.getElementById("numero").value    = ponto.numero    || "";
  document.getElementById("bairro").value    = ponto.bairro    || "";
  document.getElementById("cidade").value    = ponto.cidade    || "";
  document.getElementById("estado").value    = ponto.estado    || "";
  document.getElementById("descricao").value = ponto.descricao || "";

  document.querySelectorAll(".mat-check").forEach(cb => {
    cb.checked = (ponto.materiais || []).includes(cb.value);
  });
}

function limpar() {
  document.getElementById("nome").value      = "";
  document.getElementById("cep").value       = "";
  document.getElementById("rua").value       = "";
  document.getElementById("numero").value    = "";
  document.getElementById("bairro").value    = "";
  document.getElementById("cidade").value    = "";
  document.getElementById("estado").value    = "";
  document.getElementById("descricao").value = "";
  document.querySelectorAll(".mat-check").forEach(cb => cb.checked = false);
  idSelecionado = null;
  atualizarTabela();
}

function formularioValido(dados) {
  if (!dados.nome)                  { mostrarMensagem("Preencha o campo Nome.", "erro");           return false; }
  if (!dados.rua)                   { mostrarMensagem("Preencha a Rua (ou busque pelo CEP).", "erro"); return false; }
  if (!dados.numero)                { mostrarMensagem("Preencha o Número.", "erro");               return false; }
  if (!dados.bairro)                { mostrarMensagem("Preencha o Bairro.", "erro");               return false; }
  if (!dados.cidade)                { mostrarMensagem("Preencha a Cidade.", "erro");               return false; }
  if (!dados.estado)                { mostrarMensagem("Selecione o Estado.", "erro");               return false; }
  if (dados.materiais.length === 0) { mostrarMensagem("Selecione ao menos um material.", "erro");  return false; }
  return true;
}

async function salvar() {
  const dados = lerFormulario();
  if (!formularioValido(dados)) return;

  mostrarMensagem("Localizando o endereço no mapa...", "aviso");
  const coordenadas = await geocodificarEndereco(dados);

  if (!coordenadas) {
    mostrarMensagem("Não conseguimos localizar esse endereço no mapa. Confira o CEP/rua/cidade e tente de novo.", "erro");
    return;
  }

  try {
    const resposta = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...dados,
        usuarioId: usuarioCorrente.id,
        latitude:  coordenadas.latitude,
        longitude: coordenadas.longitude,
        ativo: true
      })
    });
    if (!resposta.ok) throw new Error();
    mostrarMensagem("Ponto cadastrado com sucesso! Ele já aparece no mapa de coleta.");
    await carregarDados();
    atualizarTabela();
    limpar();
  } catch {
    mostrarMensagem("Erro ao salvar. Verifique o servidor.", "erro");
  }
}

async function alterar() {
  if (!idSelecionado) {
    mostrarMensagem("Clique em um ponto da lista para selecioná-lo.", "aviso");
    return;
  }

  const dados = lerFormulario();
  if (!formularioValido(dados)) return;

  const pontoOriginal = pontos.find(p => p.id === idSelecionado);

  mostrarMensagem("Localizando o endereço no mapa...", "aviso");
  const coordenadas = await geocodificarEndereco(dados);

  if (!coordenadas) {
    mostrarMensagem("Não conseguimos localizar esse endereço no mapa. Confira o CEP/rua/cidade e tente de novo.", "erro");
    return;
  }

  try {
    const resposta = await fetch(`${api}/${idSelecionado}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: idSelecionado,
        usuarioId: pontoOriginal?.usuarioId,
        ...dados,
        latitude:  coordenadas.latitude,
        longitude: coordenadas.longitude,
        ativo: pontoOriginal?.ativo ?? true
      })
    });
    if (!resposta.ok) throw new Error();
    mostrarMensagem("Ponto alterado com sucesso!");
    await carregarDados();
    atualizarTabela();
    limpar();
  } catch {
    mostrarMensagem("Erro ao alterar. Verifique o servidor.", "erro");
  }
}

function abrirModal() {
  if (!idSelecionado) {
    mostrarMensagem("Clique em um ponto da lista para selecioná-lo.", "aviso");
    return;
  }
  const ponto = pontos.find(p => p.id === idSelecionado);
  document.getElementById("modal-nome-ponto").textContent = ponto.nome;
  document.getElementById("modal").classList.add("ativo");
}

function fecharModal() {
  document.getElementById("modal").classList.remove("ativo");
}

async function confirmarExclusao() {
  try {
    const resposta = await fetch(`${api}/${idSelecionado}`, { method: "DELETE" });
    if (!resposta.ok) throw new Error();
    mostrarMensagem("Ponto excluído.", "erro");
    await carregarDados();
    atualizarTabela();
    fecharModal();
    limpar();
  } catch {
    mostrarMensagem("Erro ao excluir. Verifique o servidor.", "erro");
  }
}

function pesquisar() {
  filtrarTabela();
}

function atualizarTabela() {
  filtrarTabela();
}

function filtrarTabela() {
  const termo = (document.getElementById("busca")?.value || "").toLowerCase();
  const corpo = document.getElementById("corpo-tabela");
  corpo.innerHTML = "";

  const visiveis = pontos.filter(p =>
    p.nome.toLowerCase().includes(termo)    ||
    p.bairro.toLowerCase().includes(termo)  ||
    p.cidade.toLowerCase().includes(termo)  ||
    (p.materiais || []).join(", ").toLowerCase().includes(termo)
  );

  if (visiveis.length === 0) {
    corpo.innerHTML = '<tr><td colspan="4" class="pc-vazio">Nenhum ponto encontrado.</td></tr>';
    return;
  }

  visiveis.forEach(ponto => {
    const linha = document.createElement("tr");
    if (ponto.id === idSelecionado) linha.classList.add("linha-selecionada");

    const tdAcoes = document.createElement("td");
    const divAcoes = document.createElement("div");
    divAcoes.className = "pc-acoes";

    const btnEditar = document.createElement("button");
    btnEditar.className = "pc-btn-icone editar";
    btnEditar.title = "Editar";
    btnEditar.innerHTML = iconeEditar();
    btnEditar.onclick = () => selecionarParaEditar(ponto.id);

    const btnExcluir = document.createElement("button");
    btnExcluir.className = "pc-btn-icone deletar";
    btnExcluir.title = "Excluir";
    btnExcluir.innerHTML = iconeLixeira();
    btnExcluir.onclick = () => selecionarEExcluir(ponto.id);

    const btnDetalhes = document.createElement("button");
    btnDetalhes.className = "pc-btn-icone expandir";
    btnDetalhes.title = "Detalhes";
    btnDetalhes.innerHTML = iconeChevron();
    btnDetalhes.onclick = () => alternarDetalhes(ponto.id);

    divAcoes.appendChild(btnEditar);
    divAcoes.appendChild(btnExcluir);
    divAcoes.appendChild(btnDetalhes);
    tdAcoes.appendChild(divAcoes);

    linha.innerHTML =
      "<td>" + ponto.nome + "</td>" +
      "<td>" + ponto.bairro + "</td>" +
      "<td>" + (ponto.materiais || []).join(", ") + "</td>";
    linha.appendChild(tdAcoes);

    corpo.appendChild(linha);

    const linhaDetalhes = document.createElement("tr");
    linhaDetalhes.classList.add("pc-linha-detalhes");
    linhaDetalhes.id = "detalhes-" + ponto.id;
    linhaDetalhes.style.display = "none";
    linhaDetalhes.innerHTML =
      "<td colspan='4'>" +
        "<strong>Endereço:</strong> " + ponto.endereco + ", " + ponto.bairro + " – " + ponto.cidade + "<br>" +
        "<strong>Materiais:</strong> " + ((ponto.materiais || []).join(", ") || "—") + "<br>" +
        "<strong>Descrição:</strong> " + (ponto.descricao || "—") +
      "</td>";

    corpo.appendChild(linhaDetalhes);
  });
}

function selecionarParaEditar(id) {
  idSelecionado = id;
  const ponto = pontos.find(p => p.id === id);
  preencherFormulario(ponto);
  atualizarTabela();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function selecionarEExcluir(id) {
  idSelecionado = id;
  abrirModal();
}

function alternarDetalhes(id) {
  document.querySelectorAll(".pc-linha-detalhes").forEach(linha => {
    if (linha.id !== "detalhes-" + id) linha.style.display = "none";
  });
  const detalhe = document.getElementById("detalhes-" + id);
  detalhe.style.display = detalhe.style.display === "none" ? "" : "none";
}

function mostrarMensagem(texto, tipo) {
  const area = document.getElementById("area-toasts");
  const mensagem = document.createElement("div");
  mensagem.className = "pc-toast" + (tipo ? " " + tipo : "");
  mensagem.textContent = texto;
  area.appendChild(mensagem);
  setTimeout(() => mensagem.remove(), 3000);
}

function iconeEditar() {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path stroke-linecap="round" stroke-linejoin="round" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
}

function iconeLixeira() {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polyline stroke-linecap="round" stroke-linejoin="round" points="3 6 5 6 21 6"/><path stroke-linecap="round" stroke-linejoin="round" d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path stroke-linecap="round" stroke-linejoin="round" d="M10 11v6M14 11v6"/><path stroke-linecap="round" stroke-linejoin="round" d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>';
}

function iconeChevron() {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polyline stroke-linecap="round" stroke-linejoin="round" points="6 9 12 15 18 9"/></svg>';
}