const api = "http://localhost:3000/pontosColeta"
let pontos = [];
 
let idSelecionado = null;
 
window.onload = async function () {
  await carregarDados();
  atualizarTabela();
};
 
async function carregarDados() {
  const dadosSalvos = localStorage.getItem("ecoflux_pontos");

  if (dadosSalvos) {
    pontos = JSON.parse(dadosSalvos);
  } else {
    const resposta = await fetch(api);
    pontos = await resposta.json();
    salvarNoNavegador();
  }
}
 
function salvarNoNavegador() {
  localStorage.setItem("ecoflux_pontos", JSON.stringify(pontos));
}
 
function lerFormulario() {
  return {
    nome:      document.getElementById("nome").value.trim(),
    endereco:  document.getElementById("endereco").value.trim(),
    bairro:    document.getElementById("bairro").value.trim(),
    cidade:    document.getElementById("cidade").value.trim(),
    descricao: document.getElementById("descricao").value.trim(),
    materiais: lerCheckboxes()
  };
}
 
function lerCheckboxes() {
  const checkboxes = document.querySelectorAll(".mat-check:checked");
  const materiais = [];
  checkboxes.forEach(function (cb) {
    materiais.push(cb.value);
  });
  return materiais;
}
 
function preencherFormulario(ponto) {
  document.getElementById("nome").value      = ponto.nome;
  document.getElementById("endereco").value  = ponto.endereco;
  document.getElementById("bairro").value    = ponto.bairro;
  document.getElementById("cidade").value    = ponto.cidade;
  document.getElementById("descricao").value = ponto.descricao;

  document.querySelectorAll(".mat-check").forEach(function (cb) {
    cb.checked = ponto.materiais.includes(cb.value);
  });
}
 
function limpar() {
  document.getElementById("nome").value      = "";
  document.getElementById("endereco").value  = "";
  document.getElementById("bairro").value    = "";
  document.getElementById("cidade").value    = "";
  document.getElementById("descricao").value = "";
  document.querySelectorAll(".mat-check").forEach(function (cb) {
    cb.checked = false;
  });
  idSelecionado = null;
  atualizarTabela();
}

function formularioValido(dados) {
  if (!dados.nome)               { mostrarMensagem("Preencha o campo Nome.", "erro");    return false; }
  if (!dados.endereco)           { mostrarMensagem("Preencha o Endereço.", "erro");      return false; }
  if (!dados.bairro)             { mostrarMensagem("Preencha o Bairro.", "erro");        return false; }
  if (!dados.cidade)             { mostrarMensagem("Preencha a Cidade.", "erro");        return false; }
  if (dados.materiais.length === 0) { mostrarMensagem("Selecione ao menos um material.", "erro"); return false; }
  return true;
}
 
function salvar() {
  const dados = lerFormulario();
  if (!formularioValido(dados)) return;
 
  const novoPonto = {
    id: Date.now(),
    nome:      dados.nome,
    endereco:  dados.endereco,
    bairro:    dados.bairro,
    cidade:    dados.cidade,
    materiais: dados.materiais,
    descricao: dados.descricao
  };
 
  pontos.push(novoPonto);
  salvarNoNavegador();
  atualizarTabela();
  limpar();
  mostrarMensagem("Ponto cadastrado com sucesso!");
}
 
function alterar() {
  if (!idSelecionado) {
    mostrarMensagem("Clique em um ponto da lista para selecioná-lo.", "aviso");
    return;
  }
 
  const dados = lerFormulario();
  if (!formularioValido(dados)) return;
 
  const indice = pontos.findIndex(function (p) { return p.id === idSelecionado; });
  pontos[indice].nome      = dados.nome;
  pontos[indice].endereco  = dados.endereco;
  pontos[indice].bairro    = dados.bairro;
  pontos[indice].cidade    = dados.cidade;
  pontos[indice].materiais = dados.materiais;
  pontos[indice].descricao = dados.descricao;
 
  salvarNoNavegador();
  atualizarTabela();
  limpar();
  mostrarMensagem("Ponto alterado com sucesso!");
}
 
function abrirModal() {
  if (!idSelecionado) {
    mostrarMensagem("Clique em um ponto da lista para selecioná-lo.", "aviso");
    return;
  }
  const ponto = pontos.find(function (p) { return p.id === idSelecionado; });
  document.getElementById("modal-nome-ponto").textContent = ponto.nome;
  document.getElementById("modal").classList.add("ativo");
}
 
function fecharModal() {
  document.getElementById("modal").classList.remove("ativo");
}
 
function confirmarExclusao() {
  pontos = pontos.filter(function (p) { return p.id !== idSelecionado; });
  salvarNoNavegador();
  atualizarTabela();
  fecharModal();
  limpar();
  mostrarMensagem("Ponto excluído.", "erro");
}
 
function pesquisar() {
  filtrarTabela();
}
 
function atualizarTabela() {
  const termoBusca = document.getElementById("busca") ? document.getElementById("busca").value : "";
  filtrarTabela(termoBusca);
}
 
function filtrarTabela() {
  const termo = document.getElementById("busca").value.toLowerCase();
  const corpo = document.getElementById("corpo-tabela");
  corpo.innerHTML = ""; 
 
  const pontosVisiveis = pontos.filter(function (p) {
    return (
      p.nome.toLowerCase().includes(termo)    ||
      p.bairro.toLowerCase().includes(termo)  ||
      p.cidade.toLowerCase().includes(termo)  ||
      p.materiais.join(", ").toLowerCase().includes(termo)
    );
  });
 
  if (pontosVisiveis.length === 0) {
    corpo.innerHTML = '<tr><td colspan="4" class="pc-vazio">Nenhum ponto encontrado.</td></tr>';
    return;
  }
 
  pontosVisiveis.forEach(function (ponto) {
    const linha = document.createElement("tr");
 
    if (ponto.id === idSelecionado) {
      linha.classList.add("linha-selecionada");
    }
 
    linha.innerHTML =
      "<td>" + ponto.nome + "</td>" +
      "<td>" + ponto.bairro + "</td>" +
      "<td>" + ponto.materiais.join(", ") + "</td>" +
      "<td>" +
        "<div class='pc-acoes'>" +
          "<button class='pc-btn-icone editar'   title='Editar'   onclick='selecionarParaEditar(" + ponto.id + ")'>" + iconeEditar() + "</button>" +
          "<button class='pc-btn-icone deletar'  title='Excluir'  onclick='selecionarEExcluir(" + ponto.id + ")'>" + iconeLixeira() + "</button>" +
          "<button class='pc-btn-icone expandir' title='Detalhes' onclick='alternarDetalhes(" + ponto.id + ")'>" + iconeChevron() + "</button>" +
        "</div>" +
      "</td>";
 
    corpo.appendChild(linha);
 
    const linhaDetalhes = document.createElement("tr");
    linhaDetalhes.classList.add("pc-linha-detalhes");
    linhaDetalhes.id = "detalhes-" + ponto.id;
    linhaDetalhes.style.display = "none";
    linhaDetalhes.innerHTML =
      "<td colspan='4'>" +
        "<strong>Endereço:</strong> " + ponto.endereco + ", " + ponto.bairro + " – " + ponto.cidade + "<br>" +
        "<strong>Materiais:</strong> " + (ponto.materiais.join(", ") || "—") + "<br>" +
        "<strong>Descrição:</strong> " + (ponto.descricao || "—") +
      "</td>";
 
    corpo.appendChild(linhaDetalhes);
  });
}
 
function selecionarParaEditar(id) {
  idSelecionado = id;
  const ponto = pontos.find(function (p) { return p.id === id; });
  preencherFormulario(ponto);
  atualizarTabela();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
 
function selecionarEExcluir(id) {
  idSelecionado = id;
  abrirModal();
}
 
function alternarDetalhes(id) {
  document.querySelectorAll(".pc-linha-detalhes").forEach(function (linha) {
    if (linha.id !== "detalhes-" + id) {
      linha.style.display = "none";
    }
  });
 
  const detalhe = document.getElementById("detalhes-" + id);
  if (detalhe.style.display === "none") {
    detalhe.style.display = "";
  } else {
    detalhe.style.display = "none";
  }
}
 
function mostrarMensagem(texto, tipo) {
  const area = document.getElementById("area-toasts");
 
  const mensagem = document.createElement("div");
  mensagem.className = "pc-toast" + (tipo ? " " + tipo : "");
  mensagem.textContent = texto;
 
  area.appendChild(mensagem);
 
  setTimeout(function () {
    mensagem.remove();
  }, 3000);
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