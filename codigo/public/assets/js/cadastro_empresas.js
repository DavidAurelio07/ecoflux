const EMPRESAS_API_URL = 'http://localhost:3000/empresas';

const inputNomeFantasia    = document.getElementById('emp-nomeFantasia');
const inputRazaoSocial     = document.getElementById('emp-razaoSocial');
const inputCnpj            = document.getElementById('emp-cnpj');
const inputEmail           = document.getElementById('emp-email');
const inputTelefone        = document.getElementById('emp-telefone');
const inputSite            = document.getElementById('emp-site');
const inputDescricao       = document.getElementById('emp-descricao');
const inputCep             = document.getElementById('emp-cep');
const inputRua             = document.getElementById('emp-rua');
const inputNumero          = document.getElementById('emp-numero');
const inputBairro          = document.getElementById('emp-bairro');
const inputCidade          = document.getElementById('emp-cidade');
const selectEstado         = document.getElementById('emp-estado');
const inputComplemento     = document.getElementById('emp-complemento');
const inputHorario         = document.getElementById('emp-horario');
const selectColetaAgendada = document.getElementById('emp-coletaAgendada');
const checkPF              = document.getElementById('emp-atendePF');
const checkEmp             = document.getElementById('emp-atendeEmp');
const inputRaio            = document.getElementById('emp-raio');
const selectCertificacao   = document.getElementById('emp-certificacao');

const btnBuscarCep         = document.getElementById('btn-buscar-cep');
const btnSalvar            = document.getElementById('btn-salvar');
const btnLimpar            = document.getElementById('btn-limpar');
const inputBusca           = document.getElementById('emp-busca');
const tabelaBody           = document.getElementById('emp-tbody');
const infoPaginacao        = document.getElementById('emp-pag-info');
const paginacaoContainer   = document.getElementById('emp-pag-pages');

let empresas         = [];
let empresasFiltradas = [];
let todasEmpresasGlobais = []; // lista SEM filtro por usuário, usada só para gerar IDs únicos
let idEditando       = null;
const POR_PAGINA     = 5;
let paginaAtual      = 1;

document.addEventListener('DOMContentLoaded', () => {
  carregarEmpresas();

  btnSalvar.addEventListener('click', salvarEmpresa);
  btnLimpar.addEventListener('click', limparFormulario);
  btnBuscarCep.addEventListener('click', buscarCep);
  inputBusca.addEventListener('input', filtrarEmpresas);

  inputCnpj.addEventListener('input', () => {
    let v = inputCnpj.value.replace(/\D/g, '').slice(0, 14);
    v = v.replace(/^(\d{2})(\d)/, '$1.$2');
    v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
    v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
    v = v.replace(/(\d{4})(\d)/, '$1-$2');
    inputCnpj.value = v;
  });

  inputCep.addEventListener('input', () => {
    let v = inputCep.value.replace(/\D/g, '').slice(0, 8);
    if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5);
    inputCep.value = v;
  });
});

async function carregarEmpresas() {
  try {
    const res = await fetch(EMPRESAS_API_URL);
    if (!res.ok) throw new Error();
    const todasEmpresas = await res.json();

    todasEmpresasGlobais = todasEmpresas;

    empresas = (usuarioCorrente.tipo === 'administrador')
      ? todasEmpresas
      : todasEmpresas.filter(e => String(e.usuarioId) === String(usuarioCorrente.id));

    empresasFiltradas = [...empresas];
    paginaAtual = 1;
    renderizarTabela();
  } catch {
    mostrarToast('Não foi possível conectar. Verifique se o json-server está rodando na porta 3000.', 'erro');
    tabelaBody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:#e03131;">Servidor indisponível.</td></tr>';
  }
}

async function salvarEmpresa() {
  if (!validarFormulario()) return;

  const dados = coletarFormulario();
  const empresaOriginal = empresas.find(e => e.id === idEditando);

  try {
    if (idEditando) {
      const res = await fetch(`${EMPRESAS_API_URL}/${idEditando}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: idEditando, usuarioId: empresaOriginal?.usuarioId, ...dados })
      });
      if (!res.ok) throw new Error();
      mostrarToast('Empresa atualizada com sucesso!');
    } else {
      const novoId = gerarId();
      const res = await fetch(EMPRESAS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: novoId, status: 'ativa', usuarioId: usuarioCorrente.id, ...dados })
      });
      if (!res.ok) throw new Error();
      mostrarToast('Empresa cadastrada com sucesso!');
    }

    limparFormulario();
    carregarEmpresas();
  } catch {
    mostrarToast('Erro ao salvar. Verifique o servidor.', 'erro');
  }
}

async function excluirEmpresa(id) {
  if (!confirm('Deseja realmente excluir esta empresa?')) return;
  try {
    const res = await fetch(`${EMPRESAS_API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    mostrarToast('Empresa excluída.');
    if (idEditando === id) limparFormulario();
    carregarEmpresas();
  } catch {
    mostrarToast('Erro ao excluir.', 'erro');
  }
}

function editarEmpresa(id) {
  const emp = empresas.find(e => e.id === id);
  if (!emp) return;

  idEditando = id;

  inputNomeFantasia.value    = emp.nomeFantasia    || '';
  inputRazaoSocial.value     = emp.razaoSocial     || '';
  inputCnpj.value            = emp.cnpj            || '';
  inputEmail.value           = emp.email           || '';
  inputTelefone.value        = emp.telefone        || '';
  inputSite.value            = emp.site            || '';
  inputDescricao.value       = emp.descricao       || '';
  inputCep.value             = emp.cep             || '';
  inputRua.value             = emp.rua             || '';
  inputNumero.value          = emp.numero          || '';
  inputBairro.value          = emp.bairro          || '';
  inputCidade.value          = emp.cidade          || '';
  selectEstado.value         = emp.estado          || '';
  inputComplemento.value     = emp.complemento     || '';
  inputHorario.value         = emp.horario         || '';
  selectColetaAgendada.value = emp.coletaAgendada  || '';
  checkPF.checked            = emp.atendePessoasFisicas || false;
  checkEmp.checked           = emp.atendeEmpresas  || false;
  inputRaio.value            = emp.raioAtendimento || '';
  selectCertificacao.value   = emp.certificacaoAmbiental || '';

  document.querySelectorAll('.emp-multicheck-box input[type="checkbox"]').forEach(cb => {
    cb.checked = (emp.tiposResiduos || []).includes(cb.value);
  });

  btnSalvar.textContent = '💾 Atualizar Empresa';
  document.querySelector('.emp-card').scrollIntoView({ behavior: 'smooth' });
}

function coletarFormulario() {
  const tiposResiduos = [];
  document.querySelectorAll('.emp-multicheck-box input[type="checkbox"]:checked').forEach(cb => {
    tiposResiduos.push(cb.value);
  });

  return {
    nomeFantasia:          inputNomeFantasia.value.trim(),
    razaoSocial:           inputRazaoSocial.value.trim(),
    cnpj:                  inputCnpj.value.trim(),
    email:                 inputEmail.value.trim(),
    telefone:              inputTelefone.value.trim(),
    site:                  inputSite.value.trim(),
    descricao:             inputDescricao.value.trim(),
    cep:                   inputCep.value.trim(),
    rua:                   inputRua.value.trim(),
    numero:                inputNumero.value.trim(),
    bairro:                inputBairro.value.trim(),
    cidade:                inputCidade.value.trim(),
    estado:                selectEstado.value,
    complemento:           inputComplemento.value.trim(),
    tiposResiduos,
    horario:               inputHorario.value.trim(),
    coletaAgendada:        selectColetaAgendada.value,
    atendePessoasFisicas:  checkPF.checked,
    atendeEmpresas:        checkEmp.checked,
    raioAtendimento:       Number(inputRaio.value),
    certificacaoAmbiental: selectCertificacao.value
  };
}

function validarFormulario() {
  document.querySelectorAll('.emp-field-error').forEach(el => el.classList.remove('emp-field-error'));

  const campos = [
    { el: inputNomeFantasia,  nome: 'Nome Fantasia' },
    { el: inputRazaoSocial,   nome: 'Razão Social' },
    { el: inputCnpj,          nome: 'CNPJ' },
    { el: inputEmail,         nome: 'E-mail Empresarial' },
    { el: inputTelefone,      nome: 'Telefone Comercial' },
    { el: inputDescricao,     nome: 'Descrição da Empresa' },
    { el: inputCep,           nome: 'CEP' },
    { el: inputRua,           nome: 'Rua' },
    { el: inputNumero,        nome: 'Número' },
    { el: inputBairro,        nome: 'Bairro' },
    { el: inputCidade,        nome: 'Cidade' },
    { el: selectEstado,       nome: 'Estado' },
    { el: inputHorario,       nome: 'Horário de Funcionamento' },
    { el: inputRaio,          nome: 'Raio de Atendimento' },
    { el: selectCertificacao, nome: 'Certificação Ambiental' },
  ];

  let primeiroErro = null;

  for (const { el, nome } of campos) {
    if (!el.value.trim()) {
      el.classList.add('emp-field-error');
      if (!primeiroErro) primeiroErro = { el, nome };
    }
  }

  const residuosMarcados = document.querySelectorAll('.emp-multicheck-box input[type="checkbox"]:checked');
  const multicheck = document.querySelector('.emp-multicheck-box');
  if (residuosMarcados.length === 0) {
    multicheck.classList.add('emp-field-error');
    if (!primeiroErro) primeiroErro = { el: multicheck, nome: 'Tipos de Resíduos Aceitos' };
  }

  if (primeiroErro) {
    mostrarToast(`Preencha o campo: ${primeiroErro.nome}`, 'erro');
    primeiroErro.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }

  return true;
}

function limparFormulario() {
  [inputNomeFantasia, inputRazaoSocial, inputCnpj, inputEmail, inputTelefone,
   inputSite, inputDescricao, inputCep, inputRua, inputNumero, inputBairro,
   inputCidade, inputComplemento, inputHorario, inputRaio].forEach(el => el.value = '');

  selectEstado.value         = '';
  selectColetaAgendada.value = '';
  selectCertificacao.value   = '';
  checkPF.checked            = false;
  checkEmp.checked           = false;

  document.querySelectorAll('.emp-multicheck-box input[type="checkbox"]').forEach(cb => cb.checked = false);
  document.querySelectorAll('.emp-field-error').forEach(el => el.classList.remove('emp-field-error'));

  idEditando = null;
  btnSalvar.textContent = '💾 Salvar Empresa';
}

async function buscarCep() {
  const cep = inputCep.value.replace(/\D/g, '');
  if (cep.length !== 8) {
    mostrarToast('Digite um CEP válido com 8 dígitos.', 'erro');
    return;
  }
  const original = btnBuscarCep.textContent;
  btnBuscarCep.textContent = '...';
  btnBuscarCep.disabled = true;
  try {
    const res  = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await res.json();
    if (data.erro) throw new Error();
    inputRua.value     = data.logradouro || '';
    inputBairro.value  = data.bairro     || '';
    inputCidade.value  = data.localidade || '';
    selectEstado.value = data.uf         || '';
    inputNumero.focus();
    mostrarToast('CEP encontrado!');
  } catch {
    mostrarToast('CEP não encontrado.', 'erro');
  } finally {
    btnBuscarCep.textContent = original;
    btnBuscarCep.disabled = false;
  }
}

function filtrarEmpresas() {
  const termo = inputBusca.value.toLowerCase().trim();
  empresasFiltradas = empresas.filter(e =>
    e.nomeFantasia.toLowerCase().includes(termo) ||
    e.cnpj.includes(termo) ||
    e.cidade.toLowerCase().includes(termo)
  );
  paginaAtual = 1;
  renderizarTabela();
}

function renderizarTabela() {
  const total  = empresasFiltradas.length;
  const inicio = (paginaAtual - 1) * POR_PAGINA;
  const fim    = Math.min(inicio + POR_PAGINA, total);
  const pagina = empresasFiltradas.slice(inicio, fim);

  if (pagina.length === 0) {
    tabelaBody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:#6b7f72;">Nenhuma empresa encontrada.</td></tr>';
  } else {
    tabelaBody.innerHTML = pagina.map(emp => `
      <tr>
        <td><span class="emp-id-badge">${emp.id}</span></td>
        <td><strong>${emp.nomeFantasia}</strong></td>
        <td>${emp.cnpj}</td>
        <td>${emp.cidade} / ${emp.estado}</td>
        <td>
          <span class="emp-status-pill ${emp.status === 'ativa' ? 'emp-status-active' : 'emp-status-pending'}">
            ${emp.status === 'ativa' ? 'Ativa' : 'Pendente'}
          </span>
        </td>
        <td>
          <div class="emp-row-actions">
            <button class="emp-action-btn" title="Visualizar" onclick="visualizarEmpresa('${emp.id}')">👁</button>
            <button class="emp-action-btn" title="Editar"     onclick="editarEmpresa('${emp.id}')">✏️</button>
            <button class="emp-action-btn del" title="Excluir" onclick="excluirEmpresa('${emp.id}')">🗑</button>
          </div>
        </td>
      </tr>`).join('');
  }

  infoPaginacao.textContent = total === 0
    ? 'Nenhuma empresa'
    : `Mostrando ${inicio + 1} a ${fim} de ${total} empresa${total !== 1 ? 's' : ''}`;

  renderizarPaginacao(total);
}

function renderizarPaginacao(total) {
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  paginacaoContainer.innerHTML = '';

  const btn = (label, pg, ativo, disabled) => {
    const b = document.createElement('button');
    b.className = 'emp-pag-btn' + (ativo ? ' active' : '');
    b.textContent = label;
    b.disabled = disabled;
    if (!disabled) b.addEventListener('click', () => { paginaAtual = pg; renderizarTabela(); });
    return b;
  };

  paginacaoContainer.appendChild(btn('‹', paginaAtual - 1, false, paginaAtual === 1));
  for (let i = 1; i <= totalPaginas; i++) {
    paginacaoContainer.appendChild(btn(i, i, i === paginaAtual, false));
  }
  paginacaoContainer.appendChild(btn('›', paginaAtual + 1, false, paginaAtual === totalPaginas));
}

function visualizarEmpresa(id) {
  const emp = empresas.find(e => e.id === id);
  if (!emp) return;
  alert(
    `📋 ${emp.nomeFantasia} (${emp.id})\n\n` +
    `Razão Social: ${emp.razaoSocial}\n` +
    `CNPJ: ${emp.cnpj}\n` +
    `E-mail: ${emp.email}\n` +
    `Telefone: ${emp.telefone}\n` +
    `Site: ${emp.site || '—'}\n\n` +
    `Endereço: ${emp.rua}, ${emp.numero}${emp.complemento ? ' – ' + emp.complemento : ''}\n` +
    `${emp.bairro}, ${emp.cidade} / ${emp.estado} — CEP: ${emp.cep}\n\n` +
    `Resíduos aceitos: ${(emp.tiposResiduos || []).join(', ')}\n` +
    `Horário: ${emp.horario}\n` +
    `Coleta agendada: ${emp.coletaAgendada}\n` +
    `Atende PF: ${emp.atendePessoasFisicas ? 'Sim' : 'Não'} | PJ: ${emp.atendeEmpresas ? 'Sim' : 'Não'}\n` +
    `Raio: ${emp.raioAtendimento} km\n` +
    `Certificação ambiental: ${emp.certificacaoAmbiental}\n` +
    `Status: ${emp.status}`
  );
}

function gerarId() {
  const nums = todasEmpresasGlobais.map(e => parseInt((e.id || '').replace('EMP', '')) || 0);
  const max  = nums.length ? Math.max(...nums) : 0;
  return 'EMP' + String(max + 1).padStart(3, '0');
}

function mostrarToast(msg, tipo = 'ok') {
  const t = document.createElement('div');
  t.className = 'emp-toast' + (tipo === 'erro' ? ' emp-toast-erro' : '');
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('emp-toast-visivel'));
  setTimeout(() => {
    t.classList.remove('emp-toast-visivel');
    setTimeout(() => t.remove(), 400);
  }, 3200);
}