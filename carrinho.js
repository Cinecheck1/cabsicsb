// ================= CARRINHO.JS - HYPE SUPPLY =================

function lerCarrinho(){
  try{ return JSON.parse(localStorage.getItem('hype_carrinho') || '[]'); }
  catch(e){ return []; }
}
function salvarCarrinho(lista){
  localStorage.setItem('hype_carrinho', JSON.stringify(lista));
  atualizarContador();
  renderizarCarrinho();
}
function atualizarContador(){
  const lista = lerCarrinho();
  const total = lista.reduce((s, i) => s + Number(i.qtd || 0), 0);
  document.querySelectorAll('#contador-carrinho').forEach(el => el.textContent = total);
  const badge = document.getElementById('qtd-carrinho-gaveta');
  if(badge) badge.textContent = total + (total === 1 ? ' item' : ' itens');
}
function formatarPrecoCarrinho(v){
  const s = String(v || '').replace('R$', '').trim().replace(',', '.');
  const n = Number(s);
  if(isNaN(n)) return String(v || '');
  return 'R$ ' + n.toFixed(2).replace('.', ',');
}

// ===== NÚMERO DO PEDIDO ALEATÓRIO TIPO 3NJ390Q =====
function gerarNumeroPedido(){
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const D = '0123456789';
  const r = (a) => a[Math.floor(Math.random() * a.length)];
  return r(D) + r(L) + r(L) + r(D) + r(D) + r(D) + r(L);
}

function adicionarAoCarrinho(item){
  const lista = lerCarrinho();
  const chave = (item.nome || '') + '|' + (item.cor || '') + '|' + (item.tamanho || '') + '|' + (item.acabamento || '') + '|' + (item.numero || '');
  const ach = lista.find(i => i.chave === chave);
  if(ach){ ach.qtd = Number(ach.qtd || 0) + 1; }
  else{
    lista.push({ chave: chave, nome: item.nome || '', preco: item.preco || '', cor: item.cor || '', tamanho: item.tamanho || '', acabamento: item.acabamento || '', numero: item.numero || '', foto: item.foto || '', qtd: 1 });
  }
  salvarCarrinho(lista);
  mostrarAvisoAdicionado(item.nome);
  setTimeout(() => { location.href = 'index.html#secoes'; }, 1400);
}
function mostrarAvisoAdicionado(nome){
  let aviso = document.getElementById('aviso-adicionado');
  if(!aviso){ aviso = document.createElement('div'); aviso.id = 'aviso-adicionado'; document.body.appendChild(aviso); }
  aviso.innerHTML = `
    <style>
      @keyframes descerAviso { 0%{ transform:translateY(-80px); opacity:0 } 100%{ transform:translateY(0); opacity:1 } }
      @keyframes barraAviso { from{ width:100% } to{ width:0% } }
      @keyframes popCheck { 0%{ transform:scale(0) } 70%{ transform:scale(1.2) } 100%{ transform:scale(1) } }
    </style>
    <div style="display:flex;align-items:center;gap:10px;background:#111;color:#fff;padding:12px 16px;border-radius:16px;border:1px solid #2A2A2A;box-shadow:0 16px 40px rgba(0,0,0,.6);animation:descerAviso .35s ease forwards;position:relative;overflow:hidden;width:100%">
      <span style="width:32px;height:32px;min-width:32px;background:#C6FF2E;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#111;font-weight:900;animation:popCheck .4s ease">✓</span>
      <div style="flex:1;line-height:1.2;min-width:0">
        <b style="font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Adicionado à sacola</b>
        <span style="font-size:12px;color:#A3A3A3;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nome || 'Produto'} • Continue explorando</span>
      </div>
      <div style="position:absolute;bottom:0;left:0;height:3px;background:#C6FF2E;animation:barraAviso 1.4s linear forwards"></div>
    </div>`;
  aviso.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:9999;width:min(360px, calc(100vw - 32px));';
  aviso.style.display = 'block';
}
function mudarQtd(chave, delta){
  let lista = lerCarrinho();
  lista = lista.map(i => { if(i.chave === chave) i.qtd = Number(i.qtd || 0) + delta; return i; }).filter(i => i.qtd > 0);
  salvarCarrinho(lista);
}
function removerItem(chave){
  const lista = lerCarrinho().filter(i => i.chave !== chave);
  salvarCarrinho(lista);
}

// ----- Gaveta -----
function criarGaveta(){
  if(document.getElementById('gaveta-carrinho')) return;
  const div = document.createElement('div');
  div.innerHTML = `
    <div id="gaveta-fundo" style="position:fixed;inset:0;background:rgba(0,0,0,.65);backdrop-filter:blur(2px);z-index:199;display:none"></div>
    <div id="gaveta-carrinho" style="position:fixed;top:0;right:0;bottom:0;width:min(400px,94vw);background:#0B0B0B;color:#fff;z-index:200;transform:translateX(100%);transition:.32s cubic-bezier(.2,.9,.3,1);display:flex;flex-direction:column;border-left:1px solid #262626;box-shadow:-20px 0 50px rgba(0,0,0,.6)">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:16px 18px;border-bottom:1px solid #1E1E1E">
        <div style="display:flex;align-items:center;gap:11px">
          <span style="width:40px;height:40px;border-radius:12px;background:rgba(198,255,46,.14);border:1px solid rgba(198,255,46,.3);display:flex;align-items:center;justify-content:center;color:#C6FF2E">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          </span>
          <div style="line-height:1.1">
            <b style="font-family:Sora,sans-serif;font-size:16px;display:block">Sua sacola</b>
            <span id="qtd-carrinho-gaveta" style="font-size:12px;color:#A3A3A3">0 itens</span>
          </div>
        </div>
        <button onclick="fecharCarrinho()" style="background:#161616;color:#fff;border:1px solid #262626;width:36px;height:36px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:15px">✕</button>
      </div>
      <div style="margin:12px 16px 0;background:#161616;border:1px solid #262626;border-radius:14px;padding:11px 13px;display:flex;align-items:center;gap:10px">
        <span style="width:34px;height:34px;min-width:34px;border-radius:10px;background:rgba(198,255,46,.14);display:flex;align-items:center;justify-content:center;color:#C6FF2E">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>
        </span>
        <div style="line-height:1.3"><b style="font-size:12px;display:block">Frete grátis • Manaus</b><span style="font-size:11.5px;color:#A3A3A3">Entrega rápida na sua região</span></div>
      </div>
      <div id="lista-carrinho" style="flex:1;overflow:auto;padding:14px 16px;display:flex;flex-direction:column;gap:12px"></div>
      <div style="padding:14px 16px 16px;border-top:1px solid #1E1E1E;background:#0B0B0B;padding-bottom:calc(16px + env(safe-area-inset-bottom))">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><span style="font-size:13px;color:#A3A3A3">Subtotal</span><b id="total-carrinho" style="color:#fff;font-size:18px">R$ 0,00</b></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:12px"><span style="font-size:12px;color:#A3A3A3">Frete</span><b style="font-size:12px;color:#C6FF2E">Grátis</b></div>
        <button onclick="abrirCheckout()" style="width:100%;background:#C6FF2E;color:#111;border:0;padding:16px;border-radius:999px;font-weight:800;cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center;gap:8px">
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413"/></svg>
          Finalizar no WhatsApp
        </button>
        <p style="text-align:center;font-size:11px;color:#666;margin:10px 0 0">Pagamento via Pix • Dinheiro • Cartão</p>
      </div>
    </div>`;
  document.body.appendChild(div);
  document.getElementById('gaveta-fundo').onclick = fecharCarrinho;
}

function renderizarCarrinho(){
  const box = document.getElementById('lista-carrinho');
  if(!box) return;
  const lista = lerCarrinho();
  if(!lista.length){
    box.innerHTML = `<div style="text-align:center;margin-top:42px;padding:0 10px"><div style="width:64px;height:64px;margin:0 auto 14px;border-radius:20px;background:#161616;border:1px solid #262626;display:flex;align-items:center;justify-content:center;color:#C6FF2E"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="28" height="28"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg></div><b style="font-size:15px;display:block">Sua sacola está vazia</b><p style="color:#A3A3A3;font-size:13px;line-height:1.5;margin:6px 0 0">Escolha um produto e arraste<br>o botão Adicionar à sacola.</p></div>`;
    const tot = document.getElementById('total-carrinho');
    if(tot) tot.textContent = 'R$ 0,00';
    atualizarContador();
    return;
  }
  let total = 0;
  box.innerHTML = lista.map(i => {
    const precoNum = Number(String(i.preco || '').replace('R$', '').replace(',', '.')) || 0;
    total += precoNum * Number(i.qtd || 0);
    const variacao = [i.cor, i.tamanho, i.acabamento, i.numero].filter(Boolean).join(' • ');
    return `
    <div style="display:flex;gap:12px;background:#161616;border:1px solid #262626;border-radius:16px;padding:12px">
      <img src="${i.foto || ''}" style="width:72px;height:88px;object-fit:cover;border-radius:12px;background:#222;flex-shrink:0">
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
          <b style="font-size:13.5px;display:block;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${i.nome}</b>
          <button onclick="removerItem('${i.chave}')" style="background:none;border:0;color:#666;font-size:13px;cursor:pointer;padding:2px;flex-shrink:0;line-height:1">✕</button>
        </div>
        ${variacao ? `<span style="display:inline-block;margin-top:6px;font-size:11px;color:#C6FF2E;background:rgba(198,255,46,.12);border:1px solid rgba(198,255,46,.25);padding:4px 8px;border-radius:999px;font-weight:700">${variacao}</span>` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
          <b style="color:#fff;font-size:14px">${formatarPrecoCarrinho(i.preco)}</b>
          <div style="display:flex;align-items:center;background:#0B0B0B;border:1px solid #2E2E2E;border-radius:999px;padding:3px">
            <button onclick="mudarQtd('${i.chave}', -1)" style="width:28px;height:28px;border-radius:50%;background:#1C1C1C;color:#fff;border:0;cursor:pointer;font-size:15px;line-height:1">-</button>
            <b style="min-width:26px;text-align:center;font-size:13px">${i.qtd}</b>
            <button onclick="mudarQtd('${i.chave}', 1)" style="width:28px;height:28px;border-radius:50%;background:#C6FF2E;color:#111;border:0;cursor:pointer;font-weight:800;font-size:15px;line-height:1">+</button>
          </div>
        </div>
      </div>
    </div>`;
  }).join('');
  document.getElementById('total-carrinho').textContent = 'R$ ' + total.toFixed(2).replace('.', ',');
  atualizarContador();
}

function abrirCarrinho(){
  criarGaveta();
  renderizarCarrinho();
  document.getElementById('gaveta-fundo').style.display = 'block';
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('gaveta-carrinho').style.transform = 'translateX(0)', 10);
  var btnTopo = document.querySelector('.btn-voltar-topo');
  if(btnTopo) btnTopo.classList.add('escondido-carrinho');
}
function fecharCarrinho(){
  const g = document.getElementById('gaveta-carrinho');
  const f = document.getElementById('gaveta-fundo');
  if(!g) return;
  g.style.transform = 'translateX(100%)';
  if(f) f.style.display = 'none';
  if(!document.getElementById('modal-checkout')) document.body.style.overflow = '';
  var btnTopo = document.querySelector('.btn-voltar-topo');
  if(btnTopo) btnTopo.classList.remove('escondido-carrinho');
}

// ===== CHECKOUT =====
function abrirCheckout(){
  const lista = lerCarrinho();
  if(!lista.length){ alert('Sua sacola está vazia'); return; }
  fecharCarrinho();
  let modal = document.getElementById('modal-checkout');
  if(modal) modal.remove();

  let total = 0, qtdTotal = 0, resumoHtml = '';
  lista.forEach(i => {
    const precoNum = Number(String(i.preco || '').replace('R$', '').replace(',', '.')) || 0;
    total += precoNum * Number(i.qtd || 0);
    qtdTotal += Number(i.qtd || 0);
    const variacao = [i.cor, i.tamanho].filter(Boolean).join(' • ');
    resumoHtml += `
    <div style="display:flex;gap:10px;align-items:center;padding:8px 0">
      <img src="${i.foto || ''}" style="width:36px;height:42px;object-fit:cover;border-radius:8px;background:#222;flex-shrink:0">
      <div style="flex:1;min-width:0;line-height:1.25">
        <b style="font-size:12.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${i.nome}</b>
        <span style="font-size:11px;color:#A3A3A3">${variacao ? variacao + ' • ' : ''}${i.qtd}x</span>
      </div>
      <b style="font-size:12.5px;white-space:nowrap">${formatarPrecoCarrinho(i.preco)}</b>
    </div>`;
  });
  const totalFmt = 'R$ ' + total.toFixed(2).replace('.', ',');

  const icoBag = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>';
  const icoUser = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C6FF2E" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/></svg>';
  const icoPin = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C6FF2E" stroke-width="2" stroke-linecap="round"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const icoTruck = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C6FF2E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';
  const icoCard = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C6FF2E" stroke-width="2" stroke-linecap="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>';
  const icoWpp = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413"/></svg>';

  modal = document.createElement('div');
  modal.id = 'modal-checkout';
  modal.style.cssText = 'position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';
  modal.innerHTML = `
  <div onclick="fecharCheckout()" style="position:absolute;inset:0;background:rgba(0,0,0,.75);backdrop-filter:blur(4px)"></div>
  <div style="position:relative;width:min(420px,100%);max-height:92vh;overflow:auto;background:#121212;color:#fff;border:1px solid #2A2A2A;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.7);box-sizing:border-box;overscroll-behavior:contain">
    <div style="padding:18px 18px 0 18px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
        <div style="display:flex;gap:11px;align-items:center;min-width:0">
          <span style="width:40px;height:40px;min-width:40px;border-radius:12px;background:#C6FF2E;display:flex;align-items:center;justify-content:center">${icoBag}</span>
          <div style="line-height:1.25;min-width:0">
            <b style="font-family:Sora,sans-serif;font-size:18px;display:block">Finalizar pedido</b>
            <span style="font-size:12px;color:#A3A3A3">${qtdTotal} ${qtdTotal===1?'item':'itens'} • Entrega Sáb / Dom</span>
          </div>
        </div>
        <button onclick="fecharCheckout()" style="background:#1C1C1C;color:#fff;border:1px solid #2A2A2A;width:34px;height:34px;min-width:34px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:13px">✕</button>
      </div>
    </div>
    <div style="padding:14px 18px 18px 18px">
      <div style="background:#161616;border:1px solid #262626;border-radius:14px;padding:10px 12px 10px 12px;margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b style="font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:#A3A3A3">Seu pedido</b>
          <span style="font-size:11px;color:#C6FF2E;font-weight:800">Frete Grátis</span>
        </div>
        <div style="margin-top:2px">${resumoHtml}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #262626;padding-top:10px;margin-top:4px"><span style="font-size:13px;color:#A3A3A3">Total</span><b style="font-size:16px;color:#C6FF2E">${totalFmt}</b></div>
      </div>
      <b style="font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:#A3A3A3;display:flex;align-items:center;gap:6px;margin-bottom:8px">${icoUser} Seus dados</b>
      <input id="ck-nome" placeholder="Seu nome completo *" style="width:100%;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:13px;border-radius:12px;margin-bottom:9px;outline:none;font-size:14px;box-sizing:border-box">
      <input id="ck-fone" placeholder="Seu WhatsApp *" style="width:100%;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:13px;border-radius:12px;margin-bottom:15px;outline:none;font-size:14px;box-sizing:border-box">
      <b style="font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:#A3A3A3;display:flex;align-items:center;gap:6px;margin-bottom:8px">${icoPin} Onde entregar</b>
      <div style="display:flex;gap:9px">
        <input id="ck-bairro" placeholder="Bairro *" style="flex:1;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:13px;border-radius:12px;margin-bottom:9px;outline:none;font-size:14px;box-sizing:border-box;min-width:0">
        <input id="ck-endereco" placeholder="Rua e número *" style="flex:1.3;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:13px;border-radius:12px;margin-bottom:9px;outline:none;font-size:14px;box-sizing:border-box;min-width:0">
      </div>
      <input id="ck-ref" placeholder="Ponto de referência" style="width:100%;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:13px;border-radius:12px;margin-bottom:15px;outline:none;font-size:14px;box-sizing:border-box">
      <b style="font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:#A3A3A3;display:flex;align-items:center;gap:6px;margin-bottom:8px">${icoTruck} Dia e período</b>
      <div style="display:flex;gap:8px;margin-bottom:9px">
        <button type="button" onclick="selecionarDia(this,'Sábado')" class="ck-dia" style="flex:1;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:12px;border-radius:12px;cursor:pointer;font-weight:700;font-size:13px">Sábado</button>
        <button type="button" onclick="selecionarDia(this,'Domingo')" class="ck-dia" style="flex:1;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:12px;border-radius:12px;cursor:pointer;font-weight:700;font-size:13px">Domingo</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:15px">
        <button type="button" onclick="selecionarPeriodo(this,'Manhã')" class="ck-periodo" style="flex:1;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:11px 6px;border-radius:12px;cursor:pointer;font-weight:700;font-size:12.5px">Manhã</button>
        <button type="button" onclick="selecionarPeriodo(this,'Tarde')" class="ck-periodo" style="flex:1;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:11px 6px;border-radius:12px;cursor:pointer;font-weight:700;font-size:12.5px">Tarde</button>
        <button type="button" onclick="selecionarPeriodo(this,'Noite')" class="ck-periodo" style="flex:1;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:11px 6px;border-radius:12px;cursor:pointer;font-weight:700;font-size:12.5px">Noite</button>
      </div>
      <b style="font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:#A3A3A3;display:flex;align-items:center;gap:6px;margin-bottom:8px">${icoCard} Pagamento</b>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:15px">
        <button type="button" onclick="selecionarPagamento(this,'Pix')" class="ck-pag" style="background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:12px;border-radius:12px;cursor:pointer;font-weight:700;font-size:13px">Pix</button>
        <button type="button" onclick="selecionarPagamento(this,'Dinheiro')" class="ck-pag" style="background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:12px;border-radius:12px;cursor:pointer;font-weight:700;font-size:13px">Dinheiro</button>
        <button type="button" onclick="selecionarPagamento(this,'Cartão de Crédito')" class="ck-pag" style="background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:12px;border-radius:12px;cursor:pointer;font-weight:700;font-size:13px">Crédito</button>
        <button type="button" onclick="selecionarPagamento(this,'Cartão de Débito')" class="ck-pag" style="background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:12px;border-radius:12px;cursor:pointer;font-weight:700;font-size:13px">Débito</button>
      </div>
      <textarea id="ck-obs" placeholder="Observação" style="width:100%;background:#1A1A1A;border:1px solid #2A2A2A;color:#fff;padding:12px;border-radius:12px;margin-bottom:15px;outline:none;font-size:14px;box-sizing:border-box;min-height:52px;resize:none"></textarea>
      <button onclick="confirmarPedidoWhatsApp()" style="width:100%;background:#C6FF2E;color:#111;border:0;padding:15px;border-radius:999px;font-weight:800;cursor:pointer;font-size:14.5px;display:flex;align-items:center;justify-content:center;gap:8px">${icoWpp} Confirmar no WhatsApp</button>
      <p style="text-align:center;font-size:11px;color:#7A7A7A;margin:10px 0 0">Seus dados ficam só com a loja • Sem cadastro</p>
    </div>
  </div>`;
  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';
  window._diaEntrega = '';
  window._periodoEntrega = '';
  window._pagamento = '';
}

function fecharCheckout(){
  const m = document.getElementById('modal-checkout');
  if(m) m.remove();
  document.body.style.overflow = '';
}
function selecionarDia(btn, valor){
  window._diaEntrega = valor;
  document.querySelectorAll('.ck-dia').forEach(b => { b.style.background = '#1A1A1A'; b.style.color = '#fff'; b.style.borderColor = '#2A2A2A'; });
  btn.style.background = '#C6FF2E'; btn.style.color = '#111'; btn.style.borderColor = '#C6FF2E';
}
function selecionarPeriodo(btn, valor){
  window._periodoEntrega = valor;
  document.querySelectorAll('.ck-periodo').forEach(b => { b.style.background = '#1A1A1A'; b.style.color = '#fff'; b.style.borderColor = '#2A2A2A'; });
  btn.style.background = '#C6FF2E'; btn.style.color = '#111'; btn.style.borderColor = '#C6FF2E';
}
function selecionarPagamento(btn, valor){
  window._pagamento = valor;
  document.querySelectorAll('.ck-pag').forEach(b => { b.style.background = '#1A1A1A'; b.style.color = '#fff'; b.style.borderColor = '#2A2A2A'; });
  btn.style.background = '#C6FF2E'; btn.style.color = '#111'; btn.style.borderColor = '#C6FF2E';
}

function confirmarPedidoWhatsApp(){
  const lista = lerCarrinho();
  if(!lista.length){ alert('Sua sacola está vazia'); return; }
  const nome = document.getElementById('ck-nome').value.trim();
  const fone = document.getElementById('ck-fone').value.trim();
  const bairro = document.getElementById('ck-bairro').value.trim();
  const endereco = document.getElementById('ck-endereco').value.trim();
  const ref = document.getElementById('ck-ref').value.trim();
  const obs = document.getElementById('ck-obs').value.trim();
  const dia = window._diaEntrega || '';
  const periodo = window._periodoEntrega || '';
  const pag = window._pagamento || '';
  if(!nome) return alert('Preencha seu nome');
  if(!fone) return alert('Preencha seu WhatsApp');
  if(!bairro) return alert('Preencha seu bairro');
  if(!endereco) return alert('Preencha seu endereço');
  if(!dia) return alert('Escolha o dia da entrega');
  if(!periodo) return alert('Escolha o período da entrega');
  if(!pag) return alert('Escolha a forma de pagamento');

  const pedidoId = gerarNumeroPedido();

  let produtosMsg = '';
  lista.forEach((i, idx) => {
    const variacao = [i.cor, i.tamanho, i.acabamento, i.numero].filter(Boolean).join(' / ');
    produtosMsg += `${idx+1}. ${i.nome}\n`;
    if(variacao) produtosMsg += `     ${variacao}\n`;
    produtosMsg += `     Qtd: ${i.qtd}x\n`;
  });

  const linha = '━━━━━━━━━━━━━━';

  let msg = '';
  msg += 'HYPE SUPPLY  /  MANAUS\n\n';
  msg += `// ID: #${pedidoId}\n`;
  msg += '// STATUS: NOVO PEDIDO\n';
  msg += linha + '\n\n';
  msg += '[ 01 ] PRODUTOS\n\n';
  msg += produtosMsg + '\n';
  msg += linha + '\n\n';
  msg += '[ 02 ] DADOS DO CLIENTE\n\n';
  msg += `Nome: ${nome}\n`;
  msg += `WhatsApp: ${fone}\n`;
  msg += `Bairro: ${bairro}\n`;
  msg += `Endereço: ${endereco}\n`;
  if(ref) msg += `Referência: ${ref}\n`;
  msg += '\n' + linha + '\n\n';
  msg += '[ 03 ] ENTREGA\n\n';
  msg += `Dia: ${dia}\n`;
  msg += `Período: ${periodo}\n`;
  msg += `Pagamento: ${pag}\n`;
  if(obs) msg += `\nObservação: ${obs}\n`;
  msg += '\n' + linha + '\n\n';
  msg += 'H/S - Pode confirmar meu pedido?';

  const numero = '5592999999999';
  fecharCheckout();
  document.body.style.overflow = '';
  window.open('https://wa.me/' + numero + '?text=' + encodeURIComponent(msg), '_blank');
}


document.addEventListener('DOMContentLoaded', () => {
  criarGaveta();
  atualizarContador();
  renderizarCarrinho();
  document.querySelectorAll('.carrinho-topo').forEach(el => { el.style.cursor = 'pointer'; el.onclick = abrirCarrinho; });
});
