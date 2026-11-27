"use strict";

let enviando = false;
let modoEdicao = false;

function apresentarSelecao(evento) {
  let musica = evento.detail;

  document.getElementById("nome").value = musica ? musica.nome : "";
  document.getElementById("artista").value = musica ? musica.artista.nome : "";

  modoEdicao = Boolean(musica);

  document.getElementById("salvar-musica").textContent =
    musica ? "Salvar edição" : "Cadastrar música";

  document.getElementById("excluir-musica").disabled = !musica;
  document.getElementById("nova-musica").disabled = false;

  mostrarMensagem(
    "estado-formulario",
    musica ? "Música selecionada para edição." : ""
  );
}

function iniciarNovaMusica() {
  limparSelecao();
  document.getElementById("formulario-musica").reset();

  modoEdicao = false;

  document.getElementById("salvar-musica").textContent = "Cadastrar música";
  document.getElementById("excluir-musica").disabled = true;

  mostrarMensagem("estado-formulario", "Preencha os campos para cadastrar.");
}

async function salvarMusica(evento) {
  evento.preventDefault();

  if (enviando) return;

  let nome = document.getElementById("nome").value.trim();
  let artista = document.getElementById("artista").value.trim();

  if (!nome || !artista) {
    mostrarMensagem(
      "estado-formulario",
      "Preencha o nome da música e o artista.",
      true
    );
    return;
  }

  if (modoEdicao && estadoCatalogo.idSelecionado === null) {
    mostrarMensagem(
      "estado-formulario",
      "Selecione uma música para editar.",
      true
    );
    return;
  }

  enviando = true;

  let botao = document.getElementById("salvar-musica");
  botao.disabled = true;

  definirCatalogoOcupado(true);

  try {
    let caminho = modoEdicao
      ? "/api/musicas/" + encodeURIComponent(estadoCatalogo.idSelecionado)
      : "/api/musicas";

    let metodo = modoEdicao ? "PUT" : "POST";

    await consultarApi(caminho, {
      method: metodo,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ nome, artista })
    });

    limparSelecao();
    document.getElementById("formulario-musica").reset();

    modoEdicao = false;

    document.getElementById("salvar-musica").textContent = "Cadastrar música";
    document.getElementById("excluir-musica").disabled = true;

    await carregarMusicas();

    mostrarMensagem(
      "estado-formulario",
      "Música " + (metodo === "POST" ? "cadastrada" : "editada") + " com sucesso!"
    );
  } catch (erro) {
    mostrarMensagem(
      "estado-formulario",
      erro.message,
      true
    );
  } finally {
    enviando = false;
    botao.disabled = false;
    definirCatalogoOcupado(false);
  }
}

async function excluirMusica() {
  if (enviando || estadoCatalogo.idSelecionado === null) return;

  let confirmar = confirm("Tem certeza que deseja excluir esta música?");

  if (!confirmar) return;

  enviando = true;

  document.getElementById("excluir-musica").disabled = true;
  document.getElementById("salvar-musica").disabled = true;

  definirCatalogoOcupado(true);

  try {
    let id = estadoCatalogo.idSelecionado;

    await consultarApi("/api/musicas/" + encodeURIComponent(id), {
      method: "DELETE"
    });

    limparSelecao();
    document.getElementById("formulario-musica").reset();

    modoEdicao = false;

    document.getElementById("salvar-musica").textContent = "Cadastrar música";

    await carregarMusicas();

    mostrarMensagem(
      "estado-formulario",
      "Música excluída com sucesso!"
    );
  } catch (erro) {
    mostrarMensagem(
      "estado-formulario",
      erro.message,
      true
    );
  } finally {
    enviando = false;

    document.getElementById("salvar-musica").disabled = false;

    definirCatalogoOcupado(false);

    document.getElementById("excluir-musica").disabled =
      estadoCatalogo.idSelecionado === null;
  }
}

document
  .getElementById("formulario-musica")
  .addEventListener("submit", salvarMusica);

document
  .getElementById("excluir-musica")
  .addEventListener("click", excluirMusica);

document
  .getElementById("nova-musica")
  .addEventListener("click", iniciarNovaMusica);

document.addEventListener("musica-selecionada", apresentarSelecao);

document.getElementById("salvar-musica").disabled = false;
document.getElementById("nova-musica").disabled = false;
document.getElementById("excluir-musica").disabled = true;
