/* TECNOFAG GUARD®: pré-cadastro do Lote 1.
   Envia só para o servidor da marca. Nada fica guardado no navegador.
   Se o servidor não responder, o formulário monta a mensagem e oferece o WhatsApp. */
(function () {
  "use strict";
  var form = document.getElementById("form-pre");
  if (!form || !window.fetch) return;
  var ENDERECO = "https://www.imperialvolt.com/tecnofag/pre-cadastro";
  var WHATSAPP = "5524992144995";
  var aberto = Date.now();
  var status = document.getElementById("form-status");
  var botao = form.querySelector(".form-enviar");
  var NOMES = { chaves: "Chaves", pet: "Pet (coleira)", mochila: "Mochila ou bolsa", equipamento: "Equipamento ou ferramenta", empresa: "Para minha empresa", contato: "Cartão de contato", outro: "Outro uso" };

  function erro(campo, texto) {
    var p = document.getElementById("pc-" + campo + "-erro");
    if (p) p.textContent = texto || "";
    var el = form.querySelector('[name="' + campo + '"]');
    if (el && el.type !== "checkbox") el.setAttribute("aria-invalid", texto ? "true" : "false");
  }
  function limparErros() { ["nome", "whatsapp", "email", "cidade", "interesse", "quantidade", "lgpd"].forEach(function (c) { erro(c, ""); }); }

  function coletar() {
    var interesse = [];
    form.querySelectorAll('input[name="interesse"]:checked').forEach(function (c) { interesse.push(c.value); });
    return {
      nome: form.nome.value.trim(),
      whatsapp: form.whatsapp.value.trim(),
      email: form.email.value.trim(),
      cidade: form.cidade.value.trim(),
      interesse: interesse,
      quantidade: form.quantidade.value,
      lgpd: form.lgpd.checked === true,
      site: form.site.value,
      t: Date.now() - aberto
    };
  }
  function checar(d) {
    var e = {}, dig = d.whatsapp.replace(/\D/g, "");
    if (d.nome.length < 2) e.nome = "Escreva seu nome.";
    if (dig.length < 10 || dig.length > 13) e.whatsapp = "Confira o WhatsApp com DDD, por exemplo (24) 99999-9999.";
    if (d.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email)) e.email = "Confira o e-mail ou deixe em branco.";
    if (d.cidade.length < 2) e.cidade = "Escreva sua cidade.";
    if (!d.interesse.length) e.interesse = "Marque pelo menos um uso.";
    if (!d.quantidade) e.quantidade = "Escolha a quantidade aproximada.";
    if (!d.lgpd) e.lgpd = "Para entrar na lista, marque que concorda com a política de privacidade.";
    return e;
  }
  function mostrarErros(e) {
    var primeiro = null;
    Object.keys(e).forEach(function (c) { erro(c, e[c]); if (!primeiro) primeiro = c; });
    if (primeiro) { var el = form.querySelector('[name="' + primeiro + '"]'); if (el) el.focus(); }
  }
  function linkWhats(d) {
    var q = form.quantidade.options[form.quantidade.selectedIndex].text;
    var msg = ["Olá! Quero entrar no pré-cadastro do Lote 1 do TECNOFAG GUARD®.",
      "Nome: " + d.nome, "Cidade: " + d.cidade,
      "Uso: " + d.interesse.map(function (k) { return NOMES[k]; }).join(", "),
      "Quantidade: " + q].join("\n");
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
  }
  function sucesso(posicao, jaEstava) {
    var txt = posicao ? (jaEstava ? "Você já estava na lista: é o nº " + posicao + " do Lote 1." : "Pronto! Você é o nº " + posicao + " da lista do Lote 1.") : "Pronto! Seu pré-cadastro foi recebido.";
    form.innerHTML = '<div class="form-ok" tabindex="-1"><p class="form-ok-titulo"></p><p>Quando chegar a sua vez, a equipe TECNOFAG GUARD® chama você no WhatsApp informado. Enquanto isso, acompanhe o <a href="https://www.instagram.com/tecnofagguard.com.br/" rel="noopener">Instagram oficial</a>.</p></div>';
    var box = form.querySelector(".form-ok");
    box.querySelector(".form-ok-titulo").textContent = txt;
    box.focus();
  }
  function falha(d, texto) {
    status.textContent = "";
    var p = document.createElement("span");
    p.textContent = (texto || "Não conseguimos enviar agora.") + " ";
    var a = document.createElement("a");
    a.href = linkWhats(d); a.rel = "noopener"; a.target = "_blank";
    a.textContent = "Enviar pelo WhatsApp";
    status.appendChild(p); status.appendChild(a);
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    limparErros(); status.textContent = "";
    var d = coletar(), e = checar(d);
    if (Object.keys(e).length) { mostrarErros(e); return; }
    botao.disabled = true; status.textContent = "Enviando…";
    var ctrl = window.AbortController ? new AbortController() : null;
    var tempo = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    fetch(ENDERECO, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d), signal: ctrl ? ctrl.signal : undefined, credentials: "omit", mode: "cors" })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (r) {
        clearTimeout(tempo); botao.disabled = false;
        if (r.s === 200 && r.j.ok) return sucesso(r.j.posicao, r.j.jaEstava);
        if (r.s === 422 && r.j.erros) { status.textContent = ""; return mostrarErros(r.j.erros); }
        if (r.s === 429) return falha(d, "Muitos envios seguidos deste aparelho.");
        falha(d);
      })
      .catch(function () { clearTimeout(tempo); botao.disabled = false; falha(d); });
  });
})();
