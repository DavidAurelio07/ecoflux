// Trabalho Interdisciplinar 1 - Aplicações Web
//
// Esse módulo realiza o registro de novos usuários e login para aplicações com 
// backend baseado em API REST provida pelo JSONServer
// Os dados de usuário estão localizados no arquivo db.json que acompanha este projeto.
//
// Autor: Rommel Vieira Carneiro (rommelcarneiro@gmail.com)
// Data: 09/09/2024
//
// Código LoginApp  


// Página inicial de Login
const LOGIN_URL = "/modulos/login/login.html";
let RETURN_URL = "/index.html";
const API_URL = '/usuarios';

// Objeto para o banco de dados de usuários baseado em JSON
var db_usuarios = {};

// Objeto para o usuário corrente
var usuarioCorrente = {};

// Inicializa a aplicação de Login
function initLoginApp () {
    let pagina = window.location.pathname;
    if (pagina != LOGIN_URL) {
        // INICIALIZA USUARIOCORRENTE A PARTIR DE DADOS NO LOCAL STORAGE, CASO EXISTA
        usuarioCorrenteJSON = sessionStorage.getItem('usuarioCorrente');
        if (usuarioCorrenteJSON) {
            usuarioCorrente = JSON.parse (usuarioCorrenteJSON);
        } else {
            window.location.href = LOGIN_URL;
        }

        // REGISTRA LISTENER PARA O EVENTO DE CARREGAMENTO DA PÁGINA PARA ATUALIZAR INFORMAÇÕES DO USUÁRIO
        document.addEventListener('DOMContentLoaded', function () {
            showUserInfo ('userInfo');
            montarMenuPorTipo ();
            if (typeof PAGINA_PERMISSAO !== 'undefined') {
                protegerPagina (PAGINA_PERMISSAO);
            }
        });
    }
    else {
        // LIMPA QUALQUER RETORNO SALVO ANTERIORMENTE E SEMPRE VAI PARA A HOME
        sessionStorage.removeItem('returnURL');

        // INICIALIZA BANCO DE DADOS DE USUÁRIOS
        carregarUsuarios(() => {
            console.log('Usuários carregados...');
        });
    }
};


function carregarUsuarios(callback) {
    fetch(API_URL)
    .then(response => response.json())
    .then(data => {
        db_usuarios = data;
        callback ()
    })
    .catch(error => {
        console.error('Erro ao ler usuários via API JSONServer:', error);
        displayMessage("Erro ao ler usuários");
    });
}

// Verifica se o login do usuário está ok e, se positivo, direciona para a página inicial
function loginUser (login, senha) {

    // Verifica todos os itens do banco de dados de usuarios 
    // para localizar o usuário informado no formulario de login
    for (var i = 0; i < db_usuarios.length; i++) {
        var usuario = db_usuarios[i];

        // Se encontrou login, carrega usuário corrente e salva no Session Storage
        if (login == usuario.login && senha == usuario.senha) {
            usuarioCorrente.id = usuario.id;
            usuarioCorrente.login = usuario.login;
            usuarioCorrente.email = usuario.email;
            usuarioCorrente.nome = usuario.nome;
            usuarioCorrente.tipo = usuario.tipo || 'cliente';

            // Salva os dados do usuário corrente no Session Storage, mas antes converte para string
            sessionStorage.setItem ('usuarioCorrente', JSON.stringify (usuarioCorrente));

            // Retorna true para usuário encontrado
            return true;
        }
    }

    // Se chegou até aqui é por que não encontrou o usuário e retorna falso
    return false;
}

function loginJaExiste (login) {
    for (var i = 0; i < db_usuarios.length; i++) {
        if (db_usuarios[i].login === login) {
            return true;
        }
    }
    return false;
}

function displayMessage (mensagem) {
    console.log(mensagem);
}

// Apaga os dados do usuário corrente no sessionStorage
function logoutUser () {
    sessionStorage.removeItem ('usuarioCorrente');
    window.location = LOGIN_URL;
}

function addUser (nome, login, senha, email, tipo) {

    // Cria um objeto de usuario para o novo usuario 
    let usuario = { "login": login, "senha": senha, "nome": nome, "email": email, "tipo": tipo || 'cliente' };

    // Envia dados do novo usuário para ser inserido no JSON Server
    fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(usuario),
    })
        .then(response => response.json())
        .then(data => {
            // Adiciona o novo usuário na variável db_usuarios em memória
            db_usuarios.push (data);
            displayMessage("Usuário inserido com sucesso");
        })
        .catch(error => {
            console.error('Erro ao inserir usuário via API JSONServer:', error);
            displayMessage("Erro ao inserir usuário");
        });
}

function showUserInfo (element) {
    var elemUser = document.getElementById(element);
    if (elemUser) {
        elemUser.innerHTML = `
            <div class="user-info-box">
                <span class="user-info-nome">${usuarioCorrente.nome}</span>
                <span class="user-info-tipo">${usuarioCorrente.tipo}</span>
                <button class="btn-logout" onclick="logoutUser()">Sair</button>
            </div>`;
    }
}

function protegerPagina (tiposPermitidos) {
    if (!tiposPermitidos.includes(usuarioCorrente.tipo)) {
        alert('Você não tem permissão para acessar esta página.');
        window.location.href = '/index.html';
    }
}

function montarMenuPorTipo () {
    let nav = document.querySelector('nav');
    if (!nav || !usuarioCorrente.tipo) return;

    if (usuarioCorrente.tipo === 'empresa' || usuarioCorrente.tipo === 'administrador') {
        nav.insertAdjacentHTML('beforeend', `
            <a href="/modulos/cadastro-pontos-de-coleta/">Cadastrar Ponto</a>
            <a href="/modulos/cadastro-empresas/">Cadastrar Empresa</a>`);
    }
}

// Inicializa as estruturas utilizadas pelo LoginApp
initLoginApp ();