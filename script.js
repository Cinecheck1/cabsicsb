// ============================================================
// SCRIPT.JS COMPLETO - LOJA
// Categorias: ícone, ordem e ativo vêm da aba Categorias
// ============================================================

const URL_PLANILHA = 'https://script.google.com/macros/s/AKfycbxhMsZCKdMo2Z7iczKmX9wuMm6kDma5nExVUEjV6Ylp8BC0KzcvJepDAawezJCQmbg7/exec';

// ============================================================
// 1. NORMALIZAÇÃO
// ============================================================
function normalizar(txt){
  return String(txt || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-').replace(/[^a-z0-9\-_]/g, '');
}

function chaveSolta(txt){
  return normalizar(txt).replace(/[-_]/g, '');
}

function pegar(o, ...ns){
  for(const n of ns){
    const nn = normalizar(n);
    if(o && o[nn] !== undefined && o[nn] !== null && String(o[nn]).trim() !== '') return o[nn];
  }
  return '';
}

function normalizarLinhas(lista){
  return (lista || []).map(row => {
    const o = {};
    Object.keys(row || {}).forEach(k => { o[normalizar(k)] = row[k]; });
    return o;
  });
}

function normalizarIdCat(id){
  return String(id || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^CAT0+/, 'CAT');
}

// Ícone da planilha: aceita "fa-shirt" ou "fa-solid fa-shirt".
// Qualquer coisa fora do padrão vira o ícone genérico.
function limparIcone(valor){
  const achado = String(valor || '').toLowerCase().match(/fa-[a-z0-9]+(?:-[a-z0-9]+)*/g);
  if(!achado) return 'fa-layer-group';
  const icone = achado.find(i => !['fa-solid','fa-regular','fa-brands'].includes(i));
  return icone || 'fa-layer-group';
}

// ============================================================
// 2. CACHE
// ============================================================
let cacheMemoria = null;

function lerCacheLocal(){
  try{
    const raw = localStorage.getItem('loja_cache');
    if(!raw) return null;
    const obj = JSON.parse(raw);
    if(Date.now() - obj.tempo > 30 * 1000) return null;
    return obj.dados;
  }catch(e){ return null; }
}

function salvarCacheLocal(dados){
  try{ localStorage.setItem('loja_cache', JSON.stringify({ tempo: Date.now(), dados: dados })); }catch(e){}
}

// ============================================================
// 3. PROCESSAR DADOS
// ============================================================
function processarDados(j){
  const listaP = normalizarLinhas(j.produtos);
  const listaV = normalizarLinhas(j.variacoes);
  const listaE = normalizarLinhas(j.estoque);
  const listaC = normalizarLinhas(j.categorias);

  const mapaCat = {};
  listaC.forEach(c => {
    const id = normalizarIdCat(pegar(c, 'id_categoria'));
    const sub = pegar(c, 'subcategoria') || '';
    const nome = sub || pegar(c, 'categoria') || pegar(c, 'nome') || '';
    if(!id || !nome) return;
    const ativoBruto = String(pegar(c, 'ativo') || 'SIM').trim().toUpperCase().replace('Ã', 'A');
    const ordem = Number(pegar(c, 'ordem'));
    mapaCat[id] = {
      nome: nome,
      icone: limparIcone(pegar(c, 'icone')),
      ordem: isNaN(ordem) || ordem === 0 ? 999 : ordem,
      ativo: ativoBruto !== 'NAO'
    };
  });

  const listaP2 = listaP.map(p => {
    const idCat = normalizarIdCat(pegar(p, 'id_categoria'));
    const cat = mapaCat[idCat] || null;
    const nomeCat = (cat && cat.nome) || pegar(p, 'categoria') || '';
    const preco = pegar(p, 'preco_venda', 'preco') || 0;
    const precoCusto = pegar(p, 'preco_custo') || 0;
    const foto = pegar(p, 'imagem', 'fotos', 'foto', 'img') || '';
    return {
      ...p,
      categoria: nomeCat,
      categoria_exibir: nomeCat,
      categoria_icone: cat ? cat.icone : 'fa-layer-group',
      categoria_ordem: cat ? cat.ordem : 999,
      categoria_ativo: cat ? cat.ativo : true,
      preco_venda: preco,
      preco: preco,
      preco_custo: precoCusto,
      imagem: foto,
      fotos: foto
    };
  });

  const mapaEst = {};
  const mapaEstSolto = {};
  listaE.forEach(e => {
    const q = Number(pegar(e, 'estoque_atual') || pegar(e, 'estoque') || pegar(e, 'quantidade') || pegar(e, 'qtd') || 0) || 0;
    const idV = String(pegar(e, 'id_variacao') || '');
    const skuV = String(pegar(e, 'sku_variacao') || '');
    if(idV) mapaEst[idV] = q;
    if(skuV) mapaEst[skuV.toLowerCase()] = q;
    if(idV) mapaEstSolto[chaveSolta(idV)] = q;
    if(skuV) mapaEstSolto[chaveSolta(skuV)] = q;
  });

  const variacoesComEstoque = listaV.map(v => {
    const idV = String(pegar(v, 'id_variacao') || '');
    const skuV = String(pegar(v, 'sku_variacao') || '');
    let q = mapaEst[idV];
    if(q === undefined) q = mapaEst[skuV.toLowerCase()];
    if(q === undefined) q = mapaEstSolto[chaveSolta(idV)];
    if(q === undefined) q = mapaEstSolto[chaveSolta(skuV)];
    if(q === undefined) q = Number(pegar(v, 'estoque_atual') || pegar(v, 'estoque') || pegar(v, 'quantidade') || pegar(v, 'qtd') || 0) || 0;
    return { ...v, estoque: q, estoque_atual: q };
  });

  return { produtos: listaP2, variacoes: variacoesComEstoque, estoque: listaE, categorias: listaC };
}

// ============================================================
// 4. BUSCAR DADOS
// ============================================================
async function buscarDados(){
  if(cacheMemoria) return cacheMemoria;

  const local = lerCacheLocal();
  if(local){
    cacheMemoria = processarDados(local);
    fetch(URL_PLANILHA + '?t=' + Date.now(), { cache: 'no-store' })
      .then(r => r.json())
      .then(j => { cacheMemoria = processarDados(j); salvarCacheLocal(j); })
      .catch(() => {});
    return cacheMemoria;
  }

  const j = await fetch(URL_PLANILHA + '?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json());
  salvarCacheLocal(j);
  cacheMemoria = processarDados(j);
  return cacheMemoria;
}

// ============================================================
// 5. PRODUTO <-> VARIAÇÃO - SEM MISTURAR
// ============================================================
function chaveProduto(prod){
  return chaveSolta(pegar(prod, 'id_produto', 'id', 'slug') || pegar(prod, 'nome', 'produto') || '');
}

function variacoesDoProduto(prod, listaV){
  const idProd = chaveSolta(pegar(prod, 'id_produto', 'id') || '');
  const nomeProd = chaveSolta(pegar(prod, 'nome', 'produto') || '');
  const skuProd = chaveSolta(pegar(prod, 'sku') || '');

  let vars = [];
  if(idProd) vars = listaV.filter(v => chaveSolta(pegar(v, 'id_produto') || '') === idProd);
  if(!vars.length && nomeProd) vars = listaV.filter(v => chaveSolta(pegar(v, 'produto') || pegar(v, 'nome_produto') || '') === nomeProd);
  if(!vars.length && skuProd) vars = listaV.filter(v => chaveSolta(pegar(v, 'sku') || '') === skuProd);
  return vars;
}

// ============================================================
// 6. HELPERS PRO INDEX.HTML
// ============================================================
function tamanhosDoProduto(prod, listaV){
  const vars = variacoesDoProduto(prod, listaV);
  const lista = vars.map(v => String(pegar(v, 'tamanho') || '').trim().toUpperCase()).filter(t => t && t !== 'N SEI' && t !== 'NAO SEI' && t !== 'NÃO SEI' && t.length <= 4);
  return [...new Set(lista)];
}

function coresDoProduto(prod, listaV){
  const vars = variacoesDoProduto(prod, listaV);
  const lista = vars.map(v => String(pegar(v, 'cor') || '').trim()).filter(c => c);
  return [...new Set(lista)];
}

function estoqueDoProduto(prod, listaV){
  const vars = variacoesDoProduto(prod, listaV);
  return vars.reduce((s, v) => s + (Number(v.estoque) || 0), 0);
}

function irParaProduto(slug){
  sessionStorage.setItem('produto_atual', JSON.stringify({ slug: slug }));
  location.href = 'produto.html?produto=' + encodeURIComponent(slug);
}

// ===== EFEITO DA LOGO - SÓ ONDE ELA EXISTE =====
const el = document.getElementById('logo-scramble');
if(el){
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%!&*';
  const finalText = 'HYPE SUPPLY';
  function scramble(){
    let iter = 0;
    clearInterval(window._scramble);
    window._scramble = setInterval(() => {
      el.textContent = finalText.split('').map((letra, i) => {
        if(letra === ' ') return ' ';
        if(i < iter) return finalText[i];
        return chars[Math.floor(Math.random() * chars.length)];
      }).join('');
      if(iter >= finalText.length) clearInterval(window._scramble);
      iter += 1/4;
    }, 50);
  }
  scramble();
  setInterval(scramble, 7000);
}

// ===== BUSCA COM SUGESTÕES - PUXA DA PLANILHA =====
const buscaInput = document.querySelector('.busca input');
const buscaWrap = document.querySelector('.busca-wrap');

if(buscaInput && buscaWrap){
  let sugestoesBox = document.getElementById('sugestoes');
  if(!sugestoesBox){
    sugestoesBox = document.createElement('div');
    sugestoesBox.id = 'sugestoes';
    buscaWrap.appendChild(sugestoesBox);
  }

  let listaProdutosBusca = [];

  async function carregarProdutosBusca(){
    try{
      const dados = await buscarDados();
      listaProdutosBusca = dados.produtos || [];
    }catch(e){}
  }
  carregarProdutosBusca();

  buscaInput.addEventListener('input', async () => {
    const termo = buscaInput.value.toLowerCase().trim();
    if(!termo){ sugestoesBox.style.display = 'none'; return; }

    if(!listaProdutosBusca.length) await carregarProdutosBusca();

    const filtrados = listaProdutosBusca.filter(p => {
      const nome = String(pegar(p, 'nome', 'produto') || '').toLowerCase();
      const cat = String(p.categoria || '').toLowerCase();
      return nome.includes(termo) || cat.includes(termo);
    }).slice(0, 6);

    if(!filtrados.length){ sugestoesBox.style.display = 'none'; return; }

    sugestoesBox.innerHTML = filtrados.map(p => {
      const nome = pegar(p, 'nome', 'produto') || '';
      const preco = Number(pegar(p, 'preco_venda', 'preco') || 0);
      const foto = String(pegar(p, 'imagem', 'fotos', 'foto', 'img') || p.imagem || '').split(/[;,|]/)[0].trim();
      const cat = p.categoria || '';
      const slug = chaveProduto(p);
      return `<div class="sug-item" data-slug="${slug}"><img class="sug-foto" src="${foto}" onerror="this.style.display='none'"><div class="sug-texto"><b>${nome}</b><span>${cat}</span></div><span class="sug-preco">R$ ${preco.toFixed(2).replace('.', ',')}</span></div>`;
    }).join('');
    sugestoesBox.style.display = 'block';
  });

  sugestoesBox.addEventListener('click', (e) => {
    const item = e.target.closest('[data-slug]');
    if(item) irParaProduto(item.dataset.slug);
  });

  document.addEventListener('click', (e) => {
    if(!e.target.closest('.busca-wrap')) sugestoesBox.style.display = 'none';
  });
}

// ===== CAROUSEL BENEFÍCIOS - 2 GRUPOS =====
const grupos = document.querySelectorAll('.car-grupo');
let grupoAtual = 0;
if(grupos.length > 1){
  setInterval(() => {
    grupos[grupoAtual].classList.remove('ativo');
    grupoAtual = (grupoAtual + 1) % grupos.length;
    grupos[grupoAtual].classList.add('ativo');
  }, 4000);
}

// ANIMAÇÃO QUANDO APARECER
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.animationPlayState = 'running';
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.animar').forEach(el => observer.observe(el));
