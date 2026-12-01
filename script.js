(() => {
  'use strict';

  // ===================== Elementos =====================
  const btnSim = document.getElementById('btnSim');
  const btnNao = document.getElementById('btnNao');
  const btnDeNovo = document.getElementById('btnDeNovo');
  const telaPergunta = document.getElementById('telaPergunta');
  const telaSim = document.getElementById('telaSim');
  const frase = document.getElementById('frase');
  const contador = document.getElementById('contador');
  const coracoes = document.getElementById('coracoes');
  const canvas = document.getElementById('confete');
  const ctx = canvas.getContext('2d');

  // ===================== Textos =====================
  const FRASES = [
    'Opa, quase! 😂',
    'Não tão rápido! 😏',
    'Você realmente achou que seria fácil? 😂',
    'Ops, errou o botão! ❤️',
    'Tenta de novo! KKKK',
    'Esse botão não quer colaborar 😂',
    'Hmmm... acho que você deveria clicar no SIM 🤭',
    'Esse botão tem medo de você 🙈',
    'Sério que você vai continuar? 😆',
    'O SIM tá logo ali, ó 👉❤️',
    'Errou feio, errou rude! 😂',
    'Nem vem que não tem! 😜'
  ];
  const FRASE_TROCA = 'Trocamos de lado! 🔄😂';

  const ROTULOS_NAO = [
    'NÃO 😢', 'NÃO 😢', 'NÃO 😢', 'Não? 🥺', 'Tem certeza? 😭',
    'Pensa bem 🥺', 'Última chance! 😳', 'Clica no SIM 😂', 'NÃO 😢'
  ];

  const EMOJIS = ['❤️', '💖', '💕', '💗', '💓', '💘', '🩷', '💞'];

  // ===================== Corações caindo =====================
  let intervaloCoracoes = null;

  function criarCoracao() {
    const el = document.createElement('span');
    el.className = 'coracao';
    el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const tamanho = 14 + Math.random() * 26;
    el.style.left = Math.random() * 100 + 'vw';
    el.style.fontSize = tamanho + 'px';
    el.style.animationDuration = 6 + Math.random() * 7 + 's';
    el.style.setProperty('--balanco', (Math.random() * 80 - 40).toFixed(0) + 'px');
    el.style.setProperty('--giro', (Math.random() * 90 - 45).toFixed(0) + 'deg');
    el.style.setProperty('--op', (0.45 + Math.random() * 0.5).toFixed(2));
    el.addEventListener('animationend', () => el.remove());
    coracoes.appendChild(el);
  }

  function iniciarCoracoes(intervalo) {
    clearInterval(intervaloCoracoes);
    intervaloCoracoes = setInterval(criarCoracao, intervalo);
  }

  for (let i = 0; i < 8; i++) setTimeout(criarCoracao, i * 250);
  iniciarCoracoes(450);

  // ===================== Frases =====================
  let timerFrase = null;
  let ultimaFrase = -1;

  function mostrarFrase(texto) {
    if (!texto) {
      let i;
      do { i = Math.floor(Math.random() * FRASES.length); } while (i === ultimaFrase && FRASES.length > 1);
      ultimaFrase = i;
      texto = FRASES[i];
    }
    frase.textContent = texto;
    frase.classList.remove('mostrar');
    void frase.offsetWidth; // reinicia a animação
    frase.classList.add('mostrar');
    clearTimeout(timerFrase);
    timerFrase = setTimeout(() => frase.classList.remove('mostrar'), 1800);
  }

  // ===================== O botão NÃO foge =====================
  let tentativas = 0;
  let ultimaFuga = 0;
  let escalaNao = 1;

  function tamanhoTela() {
    const vv = window.visualViewport;
    return {
      w: vv ? vv.width : document.documentElement.clientWidth,
      h: vv ? vv.height : window.innerHeight
    };
  }

  function sobrepoe(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
  }

  function soltarBotao() {
    // Na primeira fuga, prende o botão exatamente onde ele está
    // e só depois ele sai correndo (assim a animação fica bonita).
    if (btnNao.classList.contains('fugindo')) return;
    const r = btnNao.getBoundingClientRect();
    btnNao.style.left = r.left + 'px';
    btnNao.style.top = r.top + 'px';
    btnNao.classList.add('fugindo');
    document.body.appendChild(btnNao);
    void btnNao.offsetWidth;
  }

  function limitar(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function fugir() {
    const agora = Date.now();
    if (agora - ultimaFuga < 120) return; // evita disparos duplicados
    ultimaFuga = agora;
    if (telaSim.classList.contains('ativa')) return;

    tentativas++;
    soltarBotao();

    // Tamanho aleatório (mas nunca some)
    escalaNao = +(0.7 + Math.random() * 0.55).toFixed(2);
    const giro = (Math.random() * 30 - 15).toFixed(0);
    btnNao.style.setProperty('--nao-escala', escalaNao);
    btnNao.style.setProperty('--nao-giro', giro + 'deg');

    // Muda o texto de vez em quando
    if (tentativas >= 4 && Math.random() < 0.5) {
      btnNao.textContent = ROTULOS_NAO[Math.floor(Math.random() * ROTULOS_NAO.length)];
    }

    const { w: vw, h: vh } = tamanhoTela();
    const bw = btnNao.offsetWidth * escalaNao;
    const bh = btnNao.offsetHeight * escalaNao;
    const margem = 12;
    const minX = margem, maxX = Math.max(margem, vw - bw - margem);
    const minY = margem + 60, maxY = Math.max(minY, vh - bh - margem); // 60px livres p/ a frase no topo

    const simR = btnSim.getBoundingClientRect();
    const zonaSim = {
      left: simR.left - 24, right: simR.right + 24,
      top: simR.top - 24, bottom: simR.bottom + 24
    };
    const atual = btnNao.getBoundingClientRect();

    let x, y, trocou = false;

    // Às vezes troca de lado com o SIM
    if (tentativas >= 3 && Math.random() < 0.22) {
      const naoEstaAEsquerda = (atual.left + atual.width / 2) < (simR.left + simR.width / 2);
      x = naoEstaAEsquerda ? simR.right + 22 : simR.left - bw - 22;
      y = simR.top + (simR.height - bh) / 2;
      x = limitar(x, minX, maxX);
      y = limitar(y, minY, maxY);
      const candidato = { left: x, right: x + bw, top: y, bottom: y + bh };
      if (!sobrepoe(candidato, zonaSim)) {
        trocou = true;
        btnSim.animate(
          [{ translate: '0 0' }, { translate: (naoEstaAEsquerda ? '-10px' : '10px') + ' 0' }, { translate: '0 0' }],
          { duration: 300, easing: 'ease-out' }
        );
      }
    }

    if (!trocou) {
      // Posição aleatória: longe de onde estava e sem cobrir o SIM
      for (let i = 0; i < 40; i++) {
        x = minX + Math.random() * (maxX - minX);
        y = minY + Math.random() * (maxY - minY);
        const candidato = { left: x, right: x + bw, top: y, bottom: y + bh };
        const dist = Math.hypot(x - atual.left, y - atual.top);
        if (!sobrepoe(candidato, zonaSim) && dist > Math.min(160, vw / 3)) break;
      }
    }

    btnNao.style.left = x + 'px';
    btnNao.style.top = y + 'px';

    btnNao.classList.remove('tremendo');
    void btnNao.offsetWidth;
    btnNao.classList.add('tremendo');

    mostrarFrase(trocou ? FRASE_TROCA : null);

    // O SIM vai crescendo e chamando atenção
    if (tentativas >= 2) {
      const escalaSim = Math.min(1 + (tentativas - 1) * 0.07, 1.6);
      btnSim.style.setProperty('--sim-escala', escalaSim.toFixed(2));
    }

    contador.textContent = tentativas === 1
      ? '1 tentativa de clicar no NÃO 👀'
      : `${tentativas} tentativas de clicar no NÃO 👀`;

    if (navigator.vibrate) { try { navigator.vibrate(30); } catch (e) { /* ignora */ } }
  }

  // Celular: foge no toque (antes do clique acontecer)
  btnNao.addEventListener('touchstart', (e) => { e.preventDefault(); fugir(); }, { passive: false });

  // Mouse/caneta: foge ao encostar ou apertar
  btnNao.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') fugir(); });
  btnNao.addEventListener('pointerdown', (e) => { e.preventDefault(); fugir(); });

  // Se alguém conseguir "clicar" (teclado, por exemplo), ele foge mesmo assim
  btnNao.addEventListener('click', (e) => { e.preventDefault(); fugir(); });
  btnNao.addEventListener('focus', () => { btnNao.blur(); });

  // Computador: foge quando o mouse chega perto
  document.addEventListener('mousemove', (e) => {
    if (telaSim.classList.contains('ativa')) return;
    const r = btnNao.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const raio = Math.max(r.width, r.height) / 2 + 45;
    if (Math.hypot(e.clientX - cx, e.clientY - cy) < raio) fugir();
  });

  // Se a tela mudar de tamanho/girar, mantém o NÃO visível
  function manterNaTela() {
    if (!btnNao.classList.contains('fugindo')) return;
    const { w, h } = tamanhoTela();
    const r = btnNao.getBoundingClientRect();
    btnNao.style.left = limitar(r.left, 12, Math.max(12, w - r.width - 12)) + 'px';
    btnNao.style.top = limitar(r.top, 72, Math.max(72, h - r.height - 12)) + 'px';
  }
  window.addEventListener('resize', manterNaTela);
  window.addEventListener('orientationchange', () => setTimeout(manterNaTela, 300));

  // ===================== SIM! =====================
  btnSim.addEventListener('click', () => {
    telaPergunta.classList.remove('ativa');
    telaPergunta.setAttribute('aria-hidden', 'true');
    telaSim.classList.add('ativa');
    telaSim.setAttribute('aria-hidden', 'false');
    btnNao.style.display = 'none';
    frase.classList.remove('mostrar');

    iniciarCoracoes(120);
    explosaoDeCoracoes();
    soltarConfete();
    if (navigator.vibrate) { try { navigator.vibrate([80, 60, 80, 60, 200]); } catch (e) { /* ignora */ } }
  });

  btnDeNovo.addEventListener('click', () => location.reload());

  function explosaoDeCoracoes() {
    const { w, h } = tamanhoTela();
    for (let i = 0; i < 30; i++) {
      const el = document.createElement('span');
      el.textContent = EMOJIS[i % EMOJIS.length];
      el.style.cssText = `position:fixed;left:${w / 2}px;top:${h / 2}px;font-size:${18 + Math.random() * 22}px;z-index:6;pointer-events:none;`;
      document.body.appendChild(el);
      const ang = Math.random() * Math.PI * 2;
      const dist = 120 + Math.random() * Math.max(w, h) * 0.45;
      el.animate([
        { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1.2) rotate(${Math.random() * 360 - 180}deg)`, opacity: 0 }
      ], { duration: 1400 + Math.random() * 800, easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'forwards' })
        .onfinish = () => el.remove();
    }
  }

  // ===================== Confete =====================
  const CORES = ['#ff3e7f', '#ff8fb4', '#ffd166', '#ffffff', '#c77dff', '#ff6b6b', '#7bdff2'];
  let pecas = [];
  let animando = false;

  function ajustarCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', ajustarCanvas);
  ajustarCanvas();

  function soltarConfete() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const qtd = w < 600 ? 140 : 220;
    for (let i = 0; i < qtd; i++) {
      pecas.push({
        x: w / 2 + (Math.random() - 0.5) * 80,
        y: h * 0.55,
        vx: (Math.random() - 0.5) * 16,
        vy: -(8 + Math.random() * 12),
        tam: 6 + Math.random() * 7,
        cor: CORES[Math.floor(Math.random() * CORES.length)],
        giro: Math.random() * Math.PI,
        vgiro: (Math.random() - 0.5) * 0.3,
        formato: Math.random() < 0.3 ? 'circulo' : 'retangulo',
        vida: 0
      });
    }
    // chuva extra vinda de cima
    let rodadas = 0;
    const chuva = setInterval(() => {
      for (let i = 0; i < 25; i++) {
        pecas.push({
          x: Math.random() * w, y: -20,
          vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3,
          tam: 6 + Math.random() * 6,
          cor: CORES[Math.floor(Math.random() * CORES.length)],
          giro: Math.random() * Math.PI, vgiro: (Math.random() - 0.5) * 0.3,
          formato: Math.random() < 0.3 ? 'circulo' : 'retangulo', vida: 0
        });
      }
      if (++rodadas >= 8) clearInterval(chuva);
    }, 450);

    if (!animando) { animando = true; requestAnimationFrame(desenhar); }
  }

  function desenhar() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    pecas = pecas.filter(p => p.y < h + 40 && p.vida < 600);
    for (const p of pecas) {
      p.vida++;
      p.vy += 0.25;
      p.vx *= 0.99;
      p.vy = Math.min(p.vy, 6);
      p.x += p.vx + Math.sin(p.vida / 12) * 0.6;
      p.y += p.vy;
      p.giro += p.vgiro;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.giro);
      ctx.fillStyle = p.cor;
      if (p.formato === 'circulo') {
        ctx.beginPath();
        ctx.arc(0, 0, p.tam / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2);
      }
      ctx.restore();
    }
    if (pecas.length) {
      requestAnimationFrame(desenhar);
    } else {
      animando = false;
      ctx.clearRect(0, 0, w, h);
    }
  }
})();
