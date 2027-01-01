// ============================================================
// BLOCO 1. PREÇO
// ============================================================
function formatarPreco(v){
  if(v===undefined||v===null||v==='') return '';
  const s=String(v).trim();
  if(s.includes('R$')) return s;
  const n=Number(String(s).replace(',','.'));
  if(!isNaN(n)) return 'R$ '+n.toFixed(2).replace('.',',');
  return s;
}

// ============================================================
// BLOCO 2. CATEGORIA 100% DA PLANILHA
// Nome, ícone, ordem e ativo vêm da aba Categorias.
// Sem lista fixa no código.
// ============================================================
let categoriaAtual = 'todos';

function escaparHtml(t){
  return String(t||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function secaoDoProduto(p){
  const nome = String(p.categoria_exibir || p.categoria || '').trim();
  if(!nome) return { id:'outros', titulo:'Outros', icone:'fa-layer-group', ordem:999, ativo:true };
  return {
    id: normalizar(nome) || 'outros',
    titulo: nome,
    icone: p.categoria_icone || 'fa-layer-group',
    ordem: Number(p.categoria_ordem) || 999,
    ativo: p.categoria_ativo !== false
  };
}

function selecionarCategoria(id){
  categoriaAtual = id || 'todos';
  document.querySelectorAll('.cat-item').forEach(c =>
    c.classList.toggle('ativo', c.dataset.categoria === categoriaAtual));
  filtrarCategoria(categoriaAtual);
}

// Monta os 3 lugares: trilho, menu lateral e dropdown do PC.
// Categoria com ativo = NAO não entra nos botões,
// mas os produtos dela continuam aparecendo no "Todos".
function montarCategorias(secoes){
  const visiveis = secoes.filter(s => s.ativo !== false);
  const trilho = document.getElementById('categorias-trilho');
  const menuLateral = document.getElementById('menu-produtos');
  const menuPc = document.getElementById('menu-pc-categorias');

  if(categoriaAtual !== 'todos' && !visiveis.some(s => s.id === categoriaAtual)) categoriaAtual = 'todos';

  if(trilho){
    trilho.innerHTML = visiveis.map(s =>
      '<a class="cat-item'+(s.id===categoriaAtual?' ativo':'')+'" href="#'+s.id+'" data-categoria="'+s.id+'" onclick="menuIrCategoria(event,\''+s.id+'\')">'+
      '<div class="cat-ico"><i class="fa-solid '+s.icone+'"></i></div><span>'+escaparHtml(s.titulo)+'</span></a>'
    ).join('');
  }

  const linksMenu = '<a href="#todos" onclick="menuIrCategoria(event,\'todos\')">Todos</a>' +
    visiveis.map(s => '<a href="#'+s.id+'" onclick="menuIrCategoria(event,\''+s.id+'\')">'+escaparHtml(s.titulo)+'</a>').join('');

  if(menuLateral) menuLateral.innerHTML = linksMenu;
  if(menuPc) menuPc.innerHTML = linksMenu;
}

// ============================================================
// BLOCO 3. CARD DO PRODUTO
// ============================================================
function cardHtml(p){
  const foto = (p.fotos && p.fotos[0]) || p.img || '';
  const coresHtml = (p.cores||[]).map(c=>'<span style="background:'+(c.hex||'#ccc')+'"></span>').join('');
  const tamHtml = (p.tamanhos||[]).map(t=>{
    const esgotado = p.estoquePorTamanho && !(p.estoquePorTamanho[t] > 0);
    return '<span'+(esgotado ? ' class="esgotado"' : '')+'>'+t+'</span>';
  }).join('');
  const estoqueHtml = p.totalEstoque > 0
    ? '<span class="estoque">● Em estoque • '+p.totalEstoque+' un</span>'
    : '<span class="estoque" style="color:#EF4444">● Esgotado</span>';
  return '<div class="produto-card" onclick="irParaProduto(\''+p.slug+'\')">'+
    '<div class="produto-foto"><img src="'+foto+'" alt="'+escaparHtml(p.nome)+'" loading="lazy" onerror="this.src=\'https://via.placeholder.com/400x400?text=Sem+Foto\'"></div>'+
    '<div class="produto-info">'+
      '<h3>'+escaparHtml(p.nome)+'</h3>'+
      '<p class="marca">'+escaparHtml(p.marca||'')+'</p>'+
      '<div class="cores">'+coresHtml+'</div>'+
      '<div class="tamanhos">'+tamHtml+'</div>'+
      '<div class="precos"><span class="preco-antigo">'+formatarPreco(p.preco_antigo)+'</span><span class="preco">'+formatarPreco(p.preco)+'</span></div>'+
      '<button class="btn-compre-agora" onclick="event.stopPropagation(); irParaProduto(\''+p.slug+'\')">COMPRAR AGORA</button>'+
      '<div class="linha-final">'+estoqueHtml+'<span class="frete">Frete grátis</span></div>'+
    '</div></div>';
}

// ============================================================
// BLOCO 4. CARREGAR E MONTAR AS SEÇÕES
// ============================================================
async function carregar(){
  try{
    const {produtos, variacoes} = await buscarDados();
    const todos = produtos.map(prod=>{
      const vars = variacoesDoProduto(prod, variacoes, produtos);
      const total = vars.reduce((s,v)=>s+Number(v.estoque||0),0);
      const coresUnicas = [...new Set(vars.map(v=>pegar(v,'cor')).filter(Boolean))];
      const tamUnicos = [...new Set(vars.map(v=>pegar(v,'tamanho')).filter(Boolean))];
      const estoquePorTamanho = {};
      vars.forEach(v=>{
        const t = pegar(v,'tamanho');
        if(t) estoquePorTamanho[t] = (estoquePorTamanho[t]||0) + Number(v.estoque||0);
      });
      const fotosRaw = pegar(prod,'fotos','foto','img','imagem')||'';
      const fotos = fotosRaw.split(',').map(s=>s.trim()).filter(Boolean);
      let cores = coresUnicas.map(n=>({nome:n, hex:'#ccc'}));
      const coresRaw = pegar(prod,'cores');
      if(coresRaw && coresRaw.includes('#')){
        cores = coresRaw.split(',').map(par=>{ const [n,h]=par.split(':'); return {nome:(n||'').trim(), hex:(h||'#ccc').trim()}; });
      } else {
        const mapaHex={preto:'linear-gradient(135deg,#5a5a5a,#1a1a1a 60%)',branco:'linear-gradient(135deg,#ffffff,#e8e8e8)',offwhite:'#fffaf0',cinzaclaro:'#e0e0e0',cinza:'#b5b5b5',grafite:'#424242',prata:'linear-gradient(135deg,#ffffff 0%,#e6e6e6 35%,#b8b8b8 65%,#f2f2f2 100%)',marrom:'#8a5a3b',caramelo:'#d99a5c',azulmarinho:'#1d4e89',azulbebe:'#a9cdea',azulclaro:'#7cc4ff',azul:'#2f8cff',azulescuro:'#1565d8',azuloceano:'#19a7e8',turquesa:'#2ee6c8',verdeclaro:'#9be15d',verde:'#35c759',verdeescuro:'#1e9e52',verdelimao:'#c0ca33',verdemusgo:'#5a6b48',verdeoliva:'#a8b545',vermelho:'#ff3b30',vermelhoescuro:'#d9261c',vinho:'#b02340',bordo:'#8e1f3a',amarelo:'#ffd60a',amareloclaro:'#fff3a3',dourado:'linear-gradient(135deg,#fff3b0 0%,#ffd94d 35%,#e8a812 65%,#ffe98a 100%)',mostarda:'#f2b705',laranja:'#ff8a00',coral:'#ff7a59',salmao:'#ffa07a',rosabebe:'#ffc7dd',rosaclaro:'#f48fb1',rosa:'#ff5c9e',pink:'#ff2e88',lilas:'#d8a7ff',roxo:'#9b30ff',bege:'#ecd9b0',nude:'#f2d5b8',creme:'#fff3d6',caqui:'#c9c27a',cobre:'linear-gradient(135deg,#ffd9b8 0%,#f0a35e 35%,#c96a2b 65%,#ffc491 100%)',bronze:'linear-gradient(135deg,#f7dcb0 0%,#d9a95c 35%,#a8762e 65%,#ecca8a 100%)',transparente:'#f0f0f0'};
        cores = cores.map(c=>({nome:c.nome, hex:mapaHex[chaveSolta(c.nome).replace(/[^a-z]/g,'')]||'#ccc'}));
      }
      return {
        nome: pegar(prod,'nome','produto'),
        marca: pegar(prod,'marca'),
        categoria: pegar(prod,'categoria_filtro','categoria'),
        categoria_exibir: pegar(prod,'categoria_exibir','categoria_label','categoria'),
        categoria_icone: prod.categoria_icone,
        categoria_ordem: prod.categoria_ordem,
        categoria_ativo: prod.categoria_ativo,
        preco: pegar(prod,'preco','preco_venda'),
        preco_antigo: pegar(prod,'preco_antigo'),
        slug: chaveProduto(prod),
        img: fotos[0]||'',
        fotos: fotos,
        cores: cores,
        tamanhos: tamUnicos,
        estoquePorTamanho: estoquePorTamanho,
        totalEstoque: total
      };
    });
    const box = document.getElementById('secoes');
    const grupos = new Map();
    todos.forEach(p=>{
      const sec = secaoDoProduto(p);
      if(!grupos.has(sec.id)) grupos.set(sec.id, { titulo:sec.titulo, icone:sec.icone, ordem:sec.ordem, ativo:sec.ativo, lista:[] });
      grupos.get(sec.id).lista.push(p);
    });
    // Ordem das seções = coluna "ordem" da aba Categorias.
    // Sem ordem preenchida, vai pro final na ordem da planilha.
    const ids = [...grupos.keys()].sort((a,b) => grupos.get(a).ordem - grupos.get(b).ordem);
    let html = '';
    ids.forEach(id=>{
      const g = grupos.get(id);
      html += '<section class="secao" id="'+id+'" data-secao="'+id+'"><div class="titulo-secao">'+escaparHtml(g.titulo)+'<span class="frete-secao">Frete grátis</span></div><div class="catalogo">'+ g.lista.map(cardHtml).join('') +'</div></section>';
    });
    if(!html) html = '<p style="padding:16px">Nenhum produto encontrado. Verifica a coluna categoria na planilha.</p>';
    box.innerHTML = html;

    montarCategorias(ids.map(id => ({
      id:id,
      titulo:grupos.get(id).titulo,
      icone:grupos.get(id).icone,
      ordem:grupos.get(id).ordem,
      ativo:grupos.get(id).ativo
    })));
    filtrarCategoria(categoriaAtual);
  }catch(e){ document.getElementById('secoes').innerHTML='<p style="padding:16px">Erro ao carregar planilha</p>'; console.log(e); }
}

carregar();

// ============================================================
// BLOCO 5. FILTRO DE CATEGORIA
// 'todos' mostra tudo. Qualquer outro id mostra só aquela seção.
// ============================================================
function filtrarCategoria(id){
  document.querySelectorAll('#secoes .secao').forEach(function(sec){
    sec.style.display = (id === 'todos' || sec.dataset.secao === id) ? '' : 'none';
  });
}
