/* TECNOFAG GUARD®: pré-cadastro.
   Envia só para o servidor da marca. Nada fica guardado no navegador.
   Se o servidor não responder, o formulário indica o Instagram oficial da marca. */
(function () {
  "use strict";
  var form = document.getElementById("form-pre");
  if (!form || !window.fetch) return;
  var ENDERECO = "https://www.imperialvolt.com/tecnofag/pre-cadastro";
  var aberto = Date.now();
  var status = document.getElementById("form-status");
  var botao = form.querySelector(".form-enviar");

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
  function sucesso() {
    form.innerHTML = '<div class="form-ok" tabindex="-1"><p class="form-ok-titulo">Pronto! Seu pré-cadastro foi recebido.</p><p>A equipe TECNOFAG GUARD® fala com você pelo WhatsApp informado. Acompanhe o <a href="https://www.instagram.com/tecnofagguard.com.br/" rel="noopener">Instagram oficial</a>.</p></div>';
    form.querySelector(".form-ok").focus();
  }
  function falha(texto) {
    status.textContent = "";
    var p = document.createElement("span");
    p.textContent = (texto || "Não conseguimos enviar agora. Tente de novo em instantes ou fale com a gente pelo") + " ";
    var a = document.createElement("a");
    a.href = "https://www.instagram.com/tecnofagguard.com.br/"; a.rel = "noopener"; a.target = "_blank";
    a.textContent = "Instagram oficial";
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
        if (r.s === 200 && r.j.ok) return sucesso();
        if (r.s === 422 && r.j.erros) { status.textContent = ""; return mostrarErros(r.j.erros); }
        if (r.s === 429) return falha("Muitos envios seguidos deste aparelho. Tente mais tarde ou fale com a gente pelo");
        falha();
      })
      .catch(function () { clearTimeout(tempo); botao.disabled = false; falha(); });
  });
})();
