(() => {
  const TELAS = [
    { src: "imagens/01_simulado_cnh.jpg", legenda: "Simulado CNH do jeito da prova — 1.496 questões do Banco Nacional" },
    { src: "imagens/02_questao_explicacao.jpg", legenda: "Questões com placa desenhada e explicação oficial" },
    { src: "imagens/03_placas_transito.jpg", legenda: "88 placas de trânsito com filtro e modo Esconder nomes" },
    { src: "imagens/04_como_funciona.jpg", legenda: "22 cenas 'Como funciona' vistas de cima para entender a regra na rua" },
    { src: "imagens/05_prova_pratica.jpg", legenda: "Guia da prova prática com animações interativas de baliza e ladeira" },
    { src: "imagens/06_evolucao.jpg", legenda: "Evolução com gráfico dos últimos simulados e linha dos 20 acertos" },
  ];

  // 1. Lightbox de capturas de tela
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbLegenda = document.getElementById("lb-legenda");
  const btnFechar = document.getElementById("lb-fechar");
  const btnAnt = document.getElementById("lb-ant");
  const btnProx = document.getElementById("lb-prox");

  let indiceAtual = 0;

  function mostrarTela(indice) {
    indiceAtual = (indice + TELAS.length) % TELAS.length;
    const item = TELAS[indiceAtual];
    lbImg.src = item.src;
    lbImg.alt = item.legenda;
    lbLegenda.textContent = `${indiceAtual + 1} / ${TELAS.length} — ${item.legenda}`;
  }

  function abrirLightbox(indice) {
    mostrarTela(indice);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    btnFechar.focus();
  }

  function fecharLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-index]").forEach((el) => {
    el.addEventListener("click", () => abrirLightbox(Number(el.dataset.index)));
  });

  btnFechar.addEventListener("click", fecharLightbox);
  btnAnt.addEventListener("click", () => mostrarTela(indiceAtual - 1));
  btnProx.addEventListener("click", () => mostrarTela(indiceAtual + 1));

  lightbox.addEventListener("click", (ev) => {
    if (ev.target === lightbox) fecharLightbox();
  });

  document.addEventListener("keydown", (ev) => {
    if (lightbox.hidden) return;
    if (ev.key === "Escape") fecharLightbox();
    if (ev.key === "ArrowLeft") mostrarTela(indiceAtual - 1);
    if (ev.key === "ArrowRight") mostrarTela(indiceAtual + 1);
  });

  // 2. Copiar hash SHA-256
  const btnCopiar = document.getElementById("btn-copiar-sha");
  const shaTexto = document.getElementById("sha256-texto");
  if (btnCopiar && shaTexto) {
    btnCopiar.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(shaTexto.textContent.trim());
        btnCopiar.textContent = "Copiado!";
        setTimeout(() => { btnCopiar.textContent = "Copiar hash"; }, 2000);
      } catch {
        btnCopiar.textContent = "Selecione o texto";
      }
    });
  }

  // 3. Atualiza automaticamente link, versão e tamanho a partir da última Release do GitHub
  fetch("https://api.github.com/repos/jonasmartinsilvina-netizen/nareta-cnh/releases/latest")
    .then((r) => (r.ok ? r.json() : null))
    .then((rel) => {
      if (!rel || !Array.isArray(rel.assets)) return;
      const apk = rel.assets.find((a) => a.name && a.name.toLowerCase().endsWith(".apk"));
      if (!apk || !apk.browser_download_url) return;

      const versao = rel.tag_name || "v0.4";
      const mb = (apk.size / (1024 * 1024)).toFixed(1).replace(".", ",");

      ["nav-download-btn", "hero-download-btn", "footer-download-btn"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = apk.browser_download_url;
      });

      const vLabel = document.getElementById("versao-label");
      const tLabel = document.getElementById("tamanho-label");
      if (vLabel) vLabel.textContent = versao;
      if (tLabel) tLabel.textContent = `${mb} MB`;

      if (apk.digest && apk.digest.startsWith("sha256:") && shaTexto) {
        shaTexto.textContent = apk.digest.replace("sha256:", "");
      }
    })
    .catch(() => {
      // Mantém o link de fallback da v0.4 já presente no HTML
    });
})();
