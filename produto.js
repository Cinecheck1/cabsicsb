// ================= PRODUTO - HYPE SUPPLY =================
// Só aparência + separação de unidades. Lógica / IDs preservados.
// Titulo longo (kit): um item por linha, preco embaixo.
// Descricao: exatamente como esta na planilha.
const params = new URLSearchParams(location.search);
function lerSalvo(){
  try{
    const raw = sessionStorage.getItem('produto_atual');
    if(!raw) return '';
    try{ const o = JSON.parse(raw); return o.slug || o.produto || ''; }
    catch(e){ return raw; }
  }catch(e){ return ''; }
}
let slug = normalizar(params.get('produto') || lerSalvo() || '');
let p = null, estoquePlanilha = [], corSel = null, tamSel = null, numSel = null, acabSel = null, carregandoEstoque = true, fotoAtual = 0;
document.getElementById('btn-voltar-loja')?.addEventListener('click', () => {
  if(window.history.length > 1) history.back();
  else location.href = 'index.html';
});
function tirarSkeleton(id){
  const el = document.getElementById(id);
  if(!el) return;
  el.querySelectorAll('.sk').forEach(s => s.remove());
}
function mostrarTexto(id, texto){
  const el = document.getElementById(id);
  if(!el) return;
  tirarSkeleton(id);
  el.textContent = texto ?? '';
}
function montarDescricao(texto){
  const el = document.getElementById('descricao-produto');
  if(!el) return;
  tirarSkeleton('descricao-produto');
  el.classList.remove('descricao-lista');
  el.textContent = String(texto || '').trim();
}
function montarTitulo(nome){
  const el = document.getElementById('nome-produto');
  if(!el) return;
  tirarSkeleton('nome-produto');
  const texto = String(nome || '').trim();
  const caixa = el.closest('.titulo-preco');
  const longo = texto.length > 42 || texto.includes('|');
  if(caixa) caixa.classList.toggle('titulo-longo', longo);
  el.classList.toggle('titulo-longo', longo);
  if(texto.includes('|')){
    el.innerHTML = texto.split('|').map(parte =>
      '<span class="titulo-item">' + parte.trim().replace(/</g, '&lt;') + '</span>'
    ).join('');
  } else {
    el.textContent = texto;
  }
}
const coresBox = document.getElementById('cores-produto');
const tamBox = document.getElementById('tamanhos-produto');
const numBox = document.getElementById('numeros-produto');
const aviso = document.getElementById('aviso-selecao');
const estoqueEl = document.getElementById('estoque-produto');
const estoqueTotalEl = document.getElementById('estoque-total');
const swipe = document.getElementById('swipe-produto');
const contadorFotoEl = document.getElementById('contador-foto');
function formatarPreco(v){
  if(!v) return '';
  const s = String(v).trim();
  if(s.includes('R$')) return s;
  const n = Number(String(s).replace(',','.'));
  if(!isNaN(n)) return 'R$ ' + n.toFixed(2).replace('.',',');
  return s;
}
function atualizarContadorFoto(total){
  if(!contadorFotoEl) return;
  contadorFotoEl.textContent = (fotoAtual + 1) + ' / ' + (total || 1);
  contadorFotoEl.style.display = total > 1 ? 'flex' : 'none';
}
function brilhoDaCor(c){
  const mapaBrilho = {preto:'#8a8a8a', prata:'#d9d9d9', dourado:'#ffd94d', cobre:'#f0a35e', bronze:'#d9a95c'};
  const chave = chaveSolta(c.nome).replace(/[^a-z]/g,'');
  if(mapaBrilho[chave]) return mapaBrilho[chave];
  if(String(c.hex).startsWith('linear')){
    const achou = String(c.hex).match(/#[0-9a-fA-F]{6}/);
    return achou ? achou[0] : '#cccccc';
  }
  return c.hex || '#cccccc';
}
function montarTela(){
  document.title = p.nome;
  montarTitulo(p.nome);
  mostrarTexto('marca-produto', p.marca || '');
  mostrarTexto('categoria-produto', (p.categoria_exibir || p.categoria || 'ROUPAS').toUpperCase());
  mostrarTexto('preco-produto', formatarPreco(p.preco));
  mostrarTexto('preco-antigo-produto', p.preco_antigo ? formatarPreco(p.preco_antigo) : '');
  montarDescricao(p.descricao || '');
  mostrarTexto('det-categoria', p.categoria_exibir || p.categoria || '');
  mostrarTexto('det-marca', p.marca || '');
  const fotoPrincipal = document.getElementById('foto-principal');
  const miniBox = document.getElementById('miniaturas');
  miniBox.innerHTML = '';
  const fotos = p.fotos || [p.img];
  fotoAtual = 0;
  function trocarFoto(src){
    fotoPrincipal.classList.remove('carregada');
    fotoPrincipal.src = src || '';
    if(fotoPrincipal.complete && fotoPrincipal.naturalWidth) fotoPrincipal.classList.add('carregada');
  }
  fotoPrincipal.onload = () => { document.getElementById('sk-foto')?.remove(); fotoPrincipal.style.display = 'block'; fotoPrincipal.classList.add('carregada'); };
  fotoPrincipal.onerror = () => {
    if(!fotoPrincipal.dataset.tentou && fotos[fotoAtual]){
      fotoPrincipal.dataset.tentou = '1';
      setTimeout(() => trocarFoto(fotos[fotoAtual]), 800);
    }
  };
  trocarFoto(fotos[0] || '');
  atualizarContadorFoto(fotos.length);
  if(!fotos[0]) document.getElementById('sk-foto')?.remove();
  let startFotoX = 0;
  fotoPrincipal.addEventListener('touchstart', e => { startFotoX = e.touches[0].clientX; }, {passive:true});
  fotoPrincipal.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startFotoX;
    if(Math.abs(dx) < 40) return;
    if(dx < 0) fotoAtual = Math.min(fotoAtual + 1, fotos.length - 1);
    else fotoAtual = Math.max(fotoAtual - 1, 0);
    trocarFoto(fotos[fotoAtual]);
    miniBox.querySelectorAll('img').forEach((m, idx) => m.classList.toggle('ativa', idx === fotoAtual));
    atualizarContadorFoto(fotos.length);
  }, {passive:true});
  fotos.forEach((foto, i) => {
    const img = document.createElement('img');
    img.src = foto;
    if(i === 0) img.classList.add('ativa');
    img.onclick = () => {
      fotoAtual = i;
      trocarFoto(foto);
      miniBox.querySelectorAll('img').forEach(m => m.classList.remove('ativa'));
      img.classList.add('ativa');
      atualizarContadorFoto(fotos.length);
    };
    miniBox.appendChild(img);
  });
  if(p.tipo === 'tenis') document.getElementById('bloco-numero').style.display = 'block';
  if(p.tipo === 'acessorio-metal') document.getElementById('bloco-acabamento').style.display = 'block';
  coresBox.innerHTML = '';
  tamBox.innerHTML = '';
  p.cores.forEach(c => {
    const b = document.createElement('button');
    b.className = 'btn-cor';
    b.title = c.nome;
    b.setAttribute('aria-label', 'Cor ' + c.nome);
    b.innerHTML = '<span class="cor-bolinha" style="background:' + (c.hex || '#ccc') + '"></span><span class="cor-nome">' + c.nome + '</span><span class="qtd"></span>';
    b.dataset.cor = c.nome;
    b.style.setProperty('--brilho', brilhoDaCor(c));
    b.onclick = () => {
      coresBox.querySelectorAll('button').forEach(x => x.classList.remove('selecionado'));
      b.classList.add('selecionado');
      corSel = c.nome;
      const lbl = document.getElementById('cor-selecionada');
      if(lbl) lbl.textContent = '• ' + c.nome;
      atualizarEstoque();
    };
    coresBox.appendChild(b);
  });
  p.tamanhos.forEach(t => {
    const b = document.createElement('button');
    b.innerHTML = t + '<span class="qtd"></span>';
    b.dataset.tam = t;
    b.onclick = () => {
      tamBox.querySelectorAll('button').forEach(x => x.classList.remove('selecionado'));
      b.classList.add('selecionado');
      tamSel = t;
      const lbl = document.getElementById('tam-selecionado');
      if(lbl) lbl.textContent = '• ' + t;
      atualizarEstoque();
    };
    tamBox.appendChild(b);
  });
  for(let n = 34; n <= 44; n++){
    const b = document.createElement('button');
    b.innerHTML = n + '<span class="qtd"></span>';
    b.dataset.num = String(n);
    b.onclick = () => {
      numBox.querySelectorAll('button').forEach(x => x.classList.remove('selecionado'));
      b.classList.add('selecionado');
      numSel = String(n);
      atualizarEstoque();
    };
    numBox.appendChild(b);
  }
  document.querySelectorAll('#acabamentos-produto button').forEach(b => {
    b.onclick = () => {
      document.querySelectorAll('#acabamentos-produto button').forEach(x => x.classList.remove('selecionado'));
      b.classList.add('selecionado');
      acabSel = b.dataset.acab;
      atualizarEstoque();
    };
  });
}
function getEstoque(cor, tam, acab, num){
  const ach = estoquePlanilha.find(i =>
    chaveSolta(i.cor) === chaveSolta(cor) &&
    chaveSolta(i.tamanho) === chaveSolta(tam) &&
    (p.tipo !== 'acessorio-metal' || chaveSolta(i.acabamento) === chaveSolta(acab)) &&
    (p.tipo !== 'tenis' || chaveSolta(i.numero) === chaveSolta(num))
  );
  return ach ? Number(ach.estoque || 0) : null;
}
function getTotal(){ return estoquePlanilha.reduce((s, i) => s + Number(i.estoque || 0), 0); }
function somaPorCor(cor){
  return estoquePlanilha.filter(i => {
    if(chaveSolta(i.cor) !== chaveSolta(cor)) return false;
    if(tamSel && chaveSolta(i.tamanho) !== chaveSolta(tamSel)) return false;
    return true;
  }).reduce((s, i) => s + Number(i.estoque || 0), 0);
}
function somaPorTam(tam){
  return estoquePlanilha.filter(i => {
    if(chaveSolta(i.tamanho) !== chaveSolta(tam)) return false;
    if(corSel && chaveSolta(i.cor) !== chaveSolta(corSel)) return false;
    return true;
  }).reduce((s, i) => s + Number(i.estoque || 0), 0);
}
function travarSwipe(t){ swipe.style.opacity = t ? '0.4' : '1'; swipe.style.pointerEvents = t ? 'none' : 'auto'; }
function atualizarEstoque(){
  if(!p) return;
  tirarSkeleton('estoque-total');
  tirarSkeleton('estoque-produto');
  estoqueTotalEl.textContent = 'Total em estoque: ' + getTotal() + ' unidades';
  document.getElementById('det-estoque').textContent = getTotal() + ' unidades';
  coresBox.querySelectorAll('button').forEach(b => {
    const soma = somaPorCor(b.dataset.cor);
    b.querySelector('.qtd').textContent = soma + ' UNID';
    b.classList.toggle('opcao-esgotada', soma === 0);
  });
  tamBox.querySelectorAll('button').forEach(b => {
    const soma = somaPorTam(b.dataset.tam);
    b.querySelector('.qtd').textContent = soma + ' UNID';
    b.classList.toggle('opcao-esgotada', soma === 0);
  });
  if(p.tipo === 'acessorio-metal'){
    ['Dourado','Prata'].forEach(a => {
      let soma = estoquePlanilha.filter(i => chaveSolta(i.acabamento) === chaveSolta(a)).reduce((s, i) => s + Number(i.estoque || 0), 0);
      const el = document.getElementById('qtd-' + a.toLowerCase());
      if(el) el.textContent = '(' + soma + ' UNID)';
    });
  }
  const precisaAcab = p.tipo === 'acessorio-metal';
  const precisaNum = p.tipo === 'tenis';
  if(carregandoEstoque){
    estoqueEl.innerHTML = 'Carregando...';
    aviso.textContent = 'Carregando disponibilidade...';
    travarSwipe(true);
    return;
  }
  if(!corSel || !tamSel || (precisaAcab && !acabSel) || (precisaNum && !numSel)){
    const faltam = [];
    if(!corSel) faltam.push('a cor');
    if(!tamSel) faltam.push('o tamanho');
    if(precisaAcab && !acabSel) faltam.push('o acabamento');
    if(precisaNum && !numSel) faltam.push('o número');
    estoqueEl.innerHTML = ' Escolha ' + faltam.join(' e ');
    aviso.textContent = 'Falta escolher: ' + faltam.map(f => f.replace(/^(a|o) /, '')).join(' • ');
    travarSwipe(true);
    return;
  }
  const q = getEstoque(corSel, tamSel, acabSel, numSel);
  if(q === null){
    estoqueEl.innerHTML = ' Essa combinação não tem';
    aviso.textContent = 'Tenta outra cor ou outro tamanho';
    travarSwipe(true);
    return;
  }
  if(q <= 0){
    estoqueEl.innerHTML = ' Esgotado nessa opção';
    aviso.textContent = 'Essa opção acabou, escolhe outra';
    travarSwipe(true);
  } else {
    estoqueEl.innerHTML = ' Disponível • ' + q + (q === 1 ? ' unidade' : ' unidades');
    aviso.textContent = '✓ ' + corSel + ' • ' + tamSel + (acabSel ? ' • ' + acabSel : '') + ' - arrasta pra adicionar na sacola';
    travarSwipe(false);
  }
}
async function carregar(){
  carregandoEstoque = true;
  travarSwipe(true);
  try{
    const {produtos, variacoes} = await buscarDados();
    let prod = produtos.find(x => chaveSolta(chaveProduto(x)) === chaveSolta(slug));
    if(!prod) prod = produtos.find(x => chaveSolta(x.nome || '') === chaveSolta(slug));
    if(!prod){ mostrarTexto('nome-produto', 'Produto não encontrado'); carregandoEstoque = false; return; }
    const vars = variacoesDoProduto(prod, variacoes, produtos);
    estoquePlanilha = vars.map(v => ({ cor: pegar(v,'cor'), tamanho: pegar(v,'tamanho'), acabamento: pegar(v,'acabamento') || '', numero: pegar(v,'numero') || '', estoque: Number(v.estoque || 0) }));
    const unicasPorChave = (arr) => {
      const mapa = new Map();
      arr.forEach(v => {
        const k = chaveSolta(v);
        if(!mapa.has(k) && v) mapa.set(k, String(v).trim());
      });
      return [...mapa.values()];
    };
    let coresUnicas = unicasPorChave(estoquePlanilha.map(v => v.cor));
    let tamUnicos = unicasPorChave(estoquePlanilha.map(v => v.tamanho));
    if(!coresUnicas.length && pegar(prod,'cores')){
      coresUnicas = pegar(prod,'cores').split(',').map(s => s.split(':')[0].trim()).filter(Boolean);
      if(!estoquePlanilha.length) estoquePlanilha = coresUnicas.map(c => ({cor:c, tamanho:tamUnicos[0] || 'Único', acabamento:'', numero:'', estoque:999}));
      if(!tamUnicos.length) tamUnicos = ['Único'];
    }
    if(!tamUnicos.length && pegar(prod,'tamanhos')) tamUnicos = pegar(prod,'tamanhos').split(',').map(s => s.trim()).filter(Boolean);
    const fotosRaw = pegar(prod,'fotos','foto','img','imagem') || '';
    const fotos = fotosRaw.split(',').map(s => s.trim()).filter(Boolean);
    p = {
      nome: pegar(prod,'nome','produto'), marca: pegar(prod,'marca'),
      categoria: pegar(prod,'categoria_filtro','categoria'),
      categoria_exibir: pegar(prod,'categoria_exibir','categoria_label','categoria'),
      preco: pegar(prod,'preco','preco_venda'), preco_antigo: pegar(prod,'preco_antigo'),
      descricao: pegar(prod,'descricao','desc'), tipo: pegar(prod,'tipo') || '',
      img: fotos[0] || '', fotos: fotos.length ? fotos : [],
      cores: coresUnicas.map(n => ({nome:n, hex:pegar(prod,'cor_hex') || '#ccc'})), tamanhos: tamUnicos
    };
    const coresComHex = pegar(prod,'cores');
    if(coresComHex && coresComHex.includes('#')){
      p.cores = coresComHex.split(',').map(par => { const [n,h] = par.split(':'); return {nome:(n || '').trim(), hex:(h || '#ccc').trim()}; });
      const visto = new Set();
      p.cores = p.cores.filter(c => {
        const k = chaveSolta(c.nome);
        if(visto.has(k)) return false;
        visto.add(k);
        return !!c.nome;
      });
    }
    if(p.cores.length && p.cores.every(c => !c.hex || c.hex === '#ccc')){
      const mapaHex = {preto:'linear-gradient(135deg,#5a5a5a,#1a1a1a 60%)',branco:'linear-gradient(135deg,#ffffff,#e8e8e8)',offwhite:'#fffaf0',cinzaclaro:'#e0e0e0',cinza:'#b5b5b5',grafite:'#5c5c5c',prata:'linear-gradient(135deg,#ffffff 0%,#e6e6e6 35%,#b8b8b8 65%,#f2f2f2 100%)',marrom:'#8a5a3b',caramelo:'#d99a5c',azulmarinho:'#1d4e89',azulbebe:'#bfe0f7',azulclaro:'#7cc4ff',azul:'#2f8cff',azulescuro:'#1565d8',azuloceano:'#19a7e8',turquesa:'#2ee6c8',verdeclaro:'#9be15d',verde:'#35c759',verdeescuro:'#1e9e52',verdelimao:'#d4f542',verdemusgo:'#8aa864',verdeoliva:'#a8b545',vermelho:'#ff3b30',vermelhoescuro:'#d9261c',vinho:'#b02340',bordo:'#8e1f3a',amarelo:'#ffd60a',amareloclaro:'#fff3a3',dourado:'linear-gradient(135deg,#fff3b0 0%,#ffd94d 35%,#e8a812 65%,#ffe98a 100%)',mostarda:'#f2b705',laranja:'#ff8a00',coral:'#ff7a59',salmao:'#ffa07a',rosabebe:'#ffc7dd',rosaclaro:'#ff9ec4',rosa:'#ff5c9e',pink:'#ff2e88',lilas:'#d8a7ff',roxo:'#9b30ff',bege:'#ecd9b0',nude:'#f2d5b8',creme:'#fff3d6',caqui:'#c9c27a',cobre:'linear-gradient(135deg,#ffd9b8 0%,#f0a35e 35%,#c96a2b 65%,#ffc491 100%)',bronze:'linear-gradient(135deg,#f7dcb0 0%,#d9a95c 35%,#a8762e 65%,#ecca8a 100%)',transparente:'#f0f0f0'};
      p.cores = p.cores.map(c => ({nome:c.nome, hex:mapaHex[chaveSolta(c.nome).replace(/[^a-z]/g,'')] || '#ccc'}));
    }
    montarTela();
    carregandoEstoque = false;
    atualizarEstoque();
  }catch(e){
    carregandoEstoque = false;
    mostrarTexto('nome-produto', 'Erro ao carregar produto');
    console.log(e);
  }
}
carregar();
const thumb = swipe.querySelector('.swipe-thumb');
const fill = swipe.querySelector('.swipe-fill');
const texto = swipe.querySelector('.swipe-text');
let arrastando = false, startX = 0, atualX = 0, maxX = 0;
function calcMax(){ maxX = swipe.offsetWidth - thumb.offsetWidth - 8; }
calcMax();
window.addEventListener('resize', calcMax);
function setPos(x){
  atualX = Math.max(0, Math.min(x, maxX));
  thumb.style.transform = 'translateX(' + atualX + 'px) scale(' + (arrastando ? 1.08 : 1) + ')';
  fill.style.width = (atualX + 56) + 'px';
  texto.style.opacity = 1 - (atualX / maxX) * 0.8;
  swipe.classList.toggle('arrastando', arrastando && atualX > 10);
}
function comecar(e){
  if(swipe.classList.contains('sucesso')) return;
  if(carregandoEstoque) return;
  if(!corSel || !tamSel) return;
  arrastando = true;
  startX = (e.touches ? e.touches[0].clientX : e.clientX) - atualX;
  calcMax();
  swipe.classList.add('arrastando');
}
function mover(e){
  if(!arrastando) return;
  setPos((e.touches ? e.touches[0].clientX : e.clientX) - startX);
  if(e.cancelable) e.preventDefault();
}
function terminar(){
  if(!arrastando) return;
  arrastando = false;
  swipe.classList.remove('arrastando');
  if(atualX >= maxX * 0.75){
    setPos(maxX);
    swipe.classList.add('sucesso');
    adicionarAoCarrinho({ nome: p.nome, preco: p.preco, foto: (p.fotos && p.fotos[0]) || p.img || '', cor: corSel, tamanho: tamSel, acabamento: acabSel || '', numero: numSel || '' });
    if(navigator.vibrate) navigator.vibrate([60,40,60]);
    setTimeout(() => {
      swipe.classList.remove('sucesso');
      thumb.style.transition = 'transform .4s'; fill.style.transition = 'width .4s';
      setPos(0);
      setTimeout(() => { thumb.style.transition = ''; fill.style.transition = ''; }, 400);
    }, 1100);
  } else {
    thumb.style.transition = 'transform .35s'; fill.style.transition = 'width .35s';
    setPos(0);
    setTimeout(() => { thumb.style.transition = ''; fill.style.transition = ''; }, 350);
  }
}
thumb.addEventListener('mousedown', comecar);
thumb.addEventListener('touchstart', comecar, {passive:true});
swipe.addEventListener('mousedown', comecar);
swipe.addEventListener('touchstart', comecar, {passive:true});
window.addEventListener('mousemove', mover);
window.addEventListener('touchmove', mover, {passive:false});
window.addEventListener('mouseup', terminar);
window.addEventListener('touchend', terminar);
(function(){
  let btn = null, setas = null;
  function achaBtn(){
    const els = [...document.querySelectorAll('div,button,a')]
      .filter(e => e.textContent.trim().includes('Adicionar à sacola') && e.offsetWidth > 200)
      .sort((a,b) => (a.offsetWidth*a.offsetHeight) - (b.offsetWidth*b.offsetHeight));
    return els[0] || null;
  }
  function poeSetas(){
    btn = achaBtn();
    if(!btn) return;
    setas = btn.querySelector('.setas-puxar');
    if(!setas){
      btn.style.position = 'relative';
      setas = document.createElement('span');
      setas.className = 'setas-puxar';
      setas.innerHTML = '<i>›</i><i>›</i><i>›</i>';
      btn.appendChild(setas);
    }
  }
  function acompanha(){
    if(btn && setas && document.contains(btn)){
      const br = btn.getBoundingClientRect();
      const icone = [...btn.querySelectorAll('*')]
        .filter(e => !e.classList.contains('setas-puxar') && !e.closest('.setas-puxar'))
        .map(e => e.getBoundingClientRect())
        .filter(r => r.width >= 30 && r.width <= 65 && r.height >= 30 && r.height <= 65)
        .sort((a,b) => a.left - b.left)[0];
      if(icone){
        const x = icone.right - br.left + 6;
        setas.style.setProperty('left', x + 'px', 'important');
        const progresso = Math.min(1, Math.max(0, (x - 70) / 90));
        setas.style.opacity = 1 - progresso;
      }
    }
    requestAnimationFrame(acompanha);
  }
  poeSetas();
  setInterval(poeSetas, 800);
  requestAnimationFrame(acompanha);
})();
function atualizarPrazoEntrega() {
  const hoje = new Date();
  const diaSemana = hoje.getDay();
  const prazos = {0:6,1:5,2:4,3:3,4:2,5:1,6:7};
  const prazo = prazos[diaSemana];
  const elemento = document.getElementById("prazo-entrega");
  if (elemento) {
    elemento.textContent = `Em até ${prazo} ${prazo === 1 ? "dia" : "dias"}`;
  }
}
atualizarPrazoEntrega();
