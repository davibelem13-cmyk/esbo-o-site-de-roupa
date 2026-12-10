/* Painel da loja: login com senha + código do celular (TOTP); peças, fotos, preços, estoque por
   cor e tamanho, pedidos do WhatsApp, histórico e exportação para a Shopify.
   A segurança de verdade está no banco (regras RLS): sem senha + código e sem estar na lista
   de admins da loja, o banco recusa qualquer mudança, mesmo que alguém mexa neste código. */
(function(){
"use strict";
var CFG=window.PAINEL||{};
var $=function(id){return document.getElementById(id)};
var telas=["t-desligado","t-login","t-codigo","t-cadastrar","t-nova-senha","t-gestao","editor"];
function mostrar(id){telas.forEach(function(t){$(t).hidden=t!==id});$("sair").hidden=id==="t-login"||id==="t-desligado";avisar("");var f=$(id).querySelector("input");if(f)f.focus()}
function avisar(msg,erro){var a=$("aviso");a.textContent=msg||"";a.className="aviso"+(erro?" erro":"")}
function ocupado(form,sim){var b=form.querySelector("button[type=submit]");if(b)b.disabled=sim}
var moeda=function(v){return Number(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})};

document.body.className=CFG.loja||"";
$("titulo").textContent="Painel · "+(CFG.nome||"Loja");
if(!CFG.url||!CFG.chave||!window.supabase){mostrar("t-desligado");return}

/* sessão só nesta aba: fechou a aba, precisa entrar de novo */
var sb=window.supabase.createClient(CFG.url,CFG.chave,{auth:{storage:window.sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce"}});
var recuperando=false,fatorNovo=null;

/* sai sozinho depois de 20 minutos parado */
var parado;function zerar(){clearTimeout(parado);parado=setTimeout(function(){sair("Você saiu por ficar 20 minutos sem usar.")},20*60*1000)}
["click","keydown","touchstart"].forEach(function(e){document.addEventListener(e,zerar,{passive:true})});

function sair(msg){clearTimeout(parado);sb.auth.signOut().finally(function(){D.produtos=[];D.variantes=[];ED=null;if($("dlg-mov").open)$("dlg-mov").close();limpar($("lista"));limpar($("tabela-estoque"));limpar($("resumo"));mostrar("t-login");if(msg)avisar(msg)})}
$("sair").onclick=function(){sair("Você saiu do painel.")};

sb.auth.onAuthStateChange(function(ev){if(ev==="PASSWORD_RECOVERY"){recuperando=true;setTimeout(seguir,0)}});

/* decide a próxima tela conforme o nível de segurança da sessão */
function seguir(){
  sb.auth.getSession().then(function(r){
    if(!r.data.session){mostrar("t-login");return}
    zerar();
    return sb.auth.mfa.getAuthenticatorAssuranceLevel().then(function(n){
      var a=n.data||{};
      if(a.currentLevel==="aal2"){if(recuperando){mostrar("t-nova-senha");return}return entrarNaLoja()}
      if(a.nextLevel==="aal2"){mostrar("t-codigo");return}
      return cadastrarCodigo();
    });
  }).catch(function(){avisar("Não foi possível conectar. Tente de novo.",true);mostrar("t-login")});
}

$("t-login").onsubmit=function(e){e.preventDefault();var f=this;ocupado(f,true);avisar("Entrando...");
  sb.auth.signInWithPassword({email:$("email").value.trim(),password:$("senha").value}).then(function(r){
    $("senha").value="";
    if(r.error){avisar("E-mail ou senha incorretos.",true);return}
    seguir();
  }).finally(function(){ocupado(f,false)})};

$("esqueci").onclick=function(){var em=$("email").value.trim();if(!/\S+@\S+\.\S+/.test(em)){avisar("Digite seu e-mail acima e toque de novo em \"Esqueci a senha\".",true);return}
  sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname}).then(function(){
    avisar("Se esse e-mail tiver acesso, chega um link para criar nova senha.")})};

$("t-codigo").onsubmit=function(e){e.preventDefault();var f=this,c=$("codigo").value.trim();ocupado(f,true);
  sb.auth.mfa.listFactors().then(function(r){
    var fa=(r.data&&r.data.totp||[]).filter(function(x){return x.status==="verified"})[0];
    if(!fa)return cadastrarCodigo();
    return sb.auth.mfa.challengeAndVerify({factorId:fa.id,code:c}).then(function(v){
      $("codigo").value="";
      if(v.error){avisar("Código errado ou vencido. Veja o código novo no aplicativo.",true);return}
      seguir();
    });
  }).finally(function(){ocupado(f,false)})};

function cadastrarCodigo(){
  /* apaga tentativas antigas não concluídas e cria um QR code novo */
  return sb.auth.mfa.listFactors().then(function(r){
    var velhos=(r.data&&r.data.all||[]).filter(function(x){return x.status!=="verified"});
    return Promise.all(velhos.map(function(x){return sb.auth.mfa.unenroll({factorId:x.id})}));
  }).then(function(){
    return sb.auth.mfa.enroll({factorType:"totp",friendlyName:"Painel "+(CFG.nome||"")+" "+Date.now()});
  }).then(function(r){
    if(r.error){avisar("Não foi possível gerar o QR code. Saia e entre de novo.",true);return}
    fatorNovo=r.data.id;
    $("qr").src=r.data.totp.qr_code;
    $("segredo").textContent=r.data.totp.secret;
    mostrar("t-cadastrar");
  });
}
$("t-cadastrar").onsubmit=function(e){e.preventDefault();var f=this;ocupado(f,true);
  sb.auth.mfa.challengeAndVerify({factorId:fatorNovo,code:$("codigo2").value.trim()}).then(function(v){
    $("codigo2").value="";
    if(v.error){avisar("Código não confere. Espere aparecer um código novo e tente outra vez.",true);return}
    $("qr").removeAttribute("src");$("segredo").textContent="";
    seguir();
  }).finally(function(){ocupado(f,false)})};

$("t-nova-senha").onsubmit=function(e){e.preventDefault();var f=this,s=$("nova").value;
  if(s.length<12){avisar("Use pelo menos 12 caracteres.",true);return}
  ocupado(f,true);
  sb.auth.updateUser({password:s}).then(function(r){
    $("nova").value="";
    if(r.error){avisar("Não deu para salvar: escolha uma senha mais forte.",true);return}
    recuperando=false;history.replaceState(null,"",location.pathname);avisar("Senha trocada.");entrarNaLoja();
  }).finally(function(){ocupado(f,false)})};

/* ================= Gestão da loja: peças, estoque, pedidos, histórico, Shopify ================= */
var D={produtos:[],variantes:[],pedidos:[],novos:0},ABA="pecas",CONTANDO=false;
var GRADES=CFG.grades||{roupa:["P","M","G","GG"],calcado:["33/34","35/36","37/38","39/40"],unico:["Único"]};
var OCAS=CFG.ocasioes||[];
var BUCKET="fotos-lojas";

/* cria elementos sem innerHTML (nada digitado vira código na página) */
function h(tag,at){var e=document.createElement(tag);at=at||{};
  Object.keys(at).forEach(function(k){var v=at[k];if(v==null||v===false)return;
    if(k==="texto")e.textContent=v;else if(k.slice(0,2)==="on")e[k]=v;else if(k==="class")e.className=v;
    else if(k==="hidden"||k==="disabled"||k==="checked"||k==="selected")e[k]=!!v;else if(k==="value")e.value=v;else e.setAttribute(k,v===true?"":v)});
  for(var i=2;i<arguments.length;i++){var c=arguments[i];if(c==null||c===false)continue;
    (Array.isArray(c)?c:[c]).forEach(function(x){if(x!=null&&x!==false)e.append(x.nodeType?x:String(x))})}
  return e}
function limpar(e){while(e.firstChild)e.removeChild(e.firstChild);return e}
function erroBanco(r,padrao){var m=r&&r.error&&r.error.message||"";
  if(/JWT|jwt|sess|401|42501|Sem permiss/.test(m+(r&&r.error&&r.error.code||"")))return "Sem permissão ou sessão vencida: saia e entre de novo.";
  if(/duplicate key.*handle/.test(m))return "Já existe uma peça com esse endereço (handle). Troque o nome ou o handle.";
  if(/duplicate key.*sku/.test(m))return "Esse SKU já está em outra peça.";
  if(/duplicate key.*produto_id, cor, tamanho/.test(m))return "Cor e tamanho repetidos na mesma peça.";
  if(/insuficiente|inválid|resolvido|Muitos/.test(m))return m;
  return padrao||"Não foi possível salvar. Tente de novo."}
function slug(s){return window.ShopifyCSV?ShopifyCSV.slug(s):String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function urlFoto(u){if(!u)return "";if(/^https:\/\//.test(u))return u;if(/^assets\/[\w\/.-]+$/.test(u))return u;return ""}
function miniatura(u){var x=urlFoto(u);if(!x)return "";var i=x.lastIndexOf("/");return x.slice(0,i)+"/t/"+x.slice(i+1)}
function img(u,alt){var m=h("img",{alt:alt||"",loading:"lazy",decoding:"async"});var t=miniatura(u),f=urlFoto(u);
  if(t){m.src=t;m.onerror=function(){m.onerror=null;if(f)m.src=f}}return m}
function nomeVar(v){return [v.cor,v.tamanho].filter(Boolean).join(" · ")||"Único"}
function prodDe(v){return D.produtos.filter(function(p){return p.id===v.produto_id})[0]}
function varsDe(p){return D.variantes.filter(function(v){return v.produto_id===p.id}).sort(function(a,b){return a.ordem-b.ordem||a.id-b.id})}
function totalEst(p){return varsDe(p).filter(function(v){return v.ativo}).reduce(function(s,v){return s+v.estoque},0)}
function baixo(v){return v.ativo&&v.estoque<=v.estoque_minimo}
function data(x){return new Date(x).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})}

function entrarNaLoja(){
  return sb.from("admins").select("loja").eq("loja",CFG.loja).then(function(r){
    if(r.error||!r.data||!r.data.length){sair("Esta conta não tem acesso a esta loja.");return}
    mostrar("t-gestao");prepararUmaVez();carregar();
  });
}

function carregar(msg){
  avisar("Carregando...");
  return Promise.all([
    sb.from("loja_produtos").select("*").eq("loja",CFG.loja).order("ordem").order("id"),
    sb.from("loja_variantes").select("*").eq("loja",CFG.loja).order("ordem").order("id"),
    sb.from("loja_pedidos").select("id",{count:"exact",head:true}).eq("loja",CFG.loja).eq("status","novo")
  ]).then(function(r){
    if(r[0].error||r[1].error){avisar("Erro ao carregar. "+erroBanco(r[0].error?r[0]:r[1],""),true);return}
    D.produtos=r[0].data;D.variantes=r[1].data;D.novos=r[2].count||0;
    avisar(msg||"");desenharTudo();
  });
}
function desenharTudo(){resumo();categorias();
  if(ABA==="pecas")desenharPecas();if(ABA==="estoque")desenharEstoque();if(ABA==="pedidos")carregarPedidos();
  if(ABA==="historico")carregarHistorico();if(ABA==="shopify")infoShopify();
  var b=$("n-pedidos");b.hidden=!D.novos;b.textContent=D.novos}

function resumo(){
  var at=D.produtos.filter(function(p){return p.status==="ativo"});
  var vs=D.variantes.filter(function(v){var p=prodDe(v);return v.ativo&&p&&p.status==="ativo"});
  var un=0,valor=0,custo=0,semCusto=false;
  vs.forEach(function(v){var p=prodDe(v);un+=v.estoque;valor+=v.estoque*(v.preco!=null?+v.preco:+p.preco);
    if(p.custo!=null)custo+=v.estoque*p.custo;else if(v.estoque)semCusto=true});
  var esg=at.filter(function(p){return totalEst(p)===0}).length,bx=vs.filter(baixo).length;
  var c=limpar($("resumo"));
  [["Peças no site",at.length],["Unidades em estoque",un],["Valor em estoque",moeda(valor)],
   ["Custo do estoque",custo?moeda(custo)+(semCusto?"*":""):"—"],["Esgotadas",esg],["Itens com estoque baixo",bx],["Pedidos novos",D.novos]]
  .forEach(function(x,i){c.append(h("div",{class:"card"+((i===4&&x[1])||(i===5&&x[1])?" alerta":"")+(i===6&&x[1]?" novo":"")},h("b",{texto:x[1]}),h("span",{texto:x[0]})))});
}
function categorias(){
  var cs=CFG.categorias.slice();D.produtos.forEach(function(p){if(p.categoria&&cs.indexOf(p.categoria)<0)cs.push(p.categoria)});
  var f=$("f-cat"),v=f.value;limpar(f).append(h("option",{value:""},"Todas as categorias"));
  cs.forEach(function(c){f.append(h("option",{value:c},c))});f.value=v;
  var dl=limpar($("lista-cats"));cs.forEach(function(c){dl.append(h("option",{value:c}))});
}

/* ---------------- abas ---------------- */
var preparado=false;
function prepararUmaVez(){if(preparado)return;preparado=true;
  document.querySelectorAll("[data-aba]").forEach(function(b){b.onclick=function(){
    if(CONTANDO&&!confirm("Sair da contagem sem salvar?"))return;CONTANDO=false;
    ABA=b.dataset.aba;document.querySelectorAll("[data-aba]").forEach(function(x){x.setAttribute("aria-selected",String(x===b))});
    document.querySelectorAll(".aba").forEach(function(a){a.hidden=a.id!=="aba-"+ABA});desenharTudo()}});
  $("busca").oninput=desenharPecas;$("f-cat").onchange=desenharPecas;$("f-status").onchange=desenharPecas;
  $("busca-est").oninput=desenharEstoque;$("f-est").onchange=desenharEstoque;
  $("nova").onclick=function(){abrirEditor(null)};
  $("contagem").onclick=function(){CONTANDO=true;desenharEstoque()};
  $("cancelar-contagem").onclick=function(){CONTANDO=false;desenharEstoque()};
  $("salvar-contagem").onclick=salvarContagem;
  $("f-pedidos").onchange=carregarPedidos;
  $("baixar-shopify").onclick=baixarShopify;$("baixar-estoque").onclick=baixarEstoque;
  $("sh-rascunho").onchange=infoShopify;
  prepararEditor();prepararMov();
}

/* ---------------- Peças ---------------- */
function desenharPecas(){
  var q=$("busca").value.trim().toLowerCase(),fc=$("f-cat").value,fs=$("f-status").value,ul=limpar($("lista"));
  var l=D.produtos.filter(function(p){
    if(fc&&p.categoria!==fc&&(p.tags||[]).indexOf(fc)<0)return false;
    if(fs==="esgotado"){if(totalEst(p)>0)return false}else if(fs==="baixo"){if(!varsDe(p).some(baixo))return false}else if(fs&&p.status!==fs)return false;
    if(!q)return true;
    return (p.titulo+" "+p.categoria+" "+varsDe(p).map(function(v){return v.cor+" "+v.tamanho+" "+(v.sku||"")}).join(" ")).toLowerCase().indexOf(q)>=0});
  if(!l.length){ul.append(h("li",{class:"vazio",texto:D.produtos.length?"Nenhuma peça com esse filtro.":"Nenhuma peça ainda. Toque em + Nova peça."}));return}
  l.forEach(function(p){
    var t=totalEst(p),vs=varsDe(p).filter(function(v){return v.ativo}),bx=vs.filter(baixo).length;
    var etq=[];
    if(p.status!=="ativo")etq.push(h("span",{class:"etq",texto:p.status==="rascunho"?"Rascunho":"Arquivada"}));
    if(!t)etq.push(h("span",{class:"etq nao",texto:"Esgotada"}));else if(bx)etq.push(h("span",{class:"etq aviso",texto:bx+" com estoque baixo"}));
    if(p.preco_antigo)etq.push(h("span",{class:"etq",texto:"Promoção"}));
    var li=h("li",{class:"peca"+(t?"":" esgotada")},
      img((p.fotos||[])[0],""),
      h("div",{},h("h3",{texto:p.titulo}),
        h("p",{class:"mini"},moeda(p.preco)+(p.preco_antigo?" (era "+moeda(p.preco_antigo)+")":"")+" · "+p.categoria+" · "+t+" un."),
        h("p",{class:"mini variantes-resumo"},vs.map(function(v){return h("span",{class:v.estoque?(baixo(v)?"aviso":""):"nao",texto:nomeVar(v)+": "+v.estoque})})),
        h("div",{class:"etqs"},etq)),
      h("div",{class:"acoes"},h("button",{class:"btn ol",type:"button",texto:"Editar",onclick:function(){abrirEditor(p)}}),
        h("button",{class:"lk",type:"button",texto:"Estoque",onclick:function(){$("busca-est").value=p.titulo;document.querySelector('[data-aba="estoque"]').click()}})));
    ul.append(li);
  });
}

/* ---------------- Editor de peça ---------------- */
var ED=null; /* {p, fotos:[], cores:[{nome,hex,foto}], tams:[], vars:{chave:{...}}} */
function prepararEditor(){
  var oc=$("ed-oc");OCAS.forEach(function(o,i){oc.append(h("option",{value:String(i)},o))});
  $("ed-fechar").onclick=fecharEditor;
  $("ed-grade").onchange=function(){var g=this.value;if(GRADES[g])$("ed-tams").value=GRADES[g].join(", ");lerTams();desenharVariantes()};
  $("ed-tams").onchange=function(){$("ed-grade").value="outro";lerTams();desenharVariantes()};
  $("ed-addcor").onclick=function(){ED.cores.push({nome:"",hex:"#888888",foto:null});desenharCores();desenharVariantes();
    var ins=$("ed-cores").querySelectorAll("input[type=text]");if(ins.length)ins[ins.length-1].focus()};
  $("ed-nome").oninput=function(){if(!ED.p)$("ed-handle").value=slug(this.value)};
  $("ed-upload").onchange=function(){enviarFotos(this.files);this.value=""};
  $("ed-upvideo").onchange=function(){enviarVideo(this.files[0]);this.value=""};
  $("f-peca").onsubmit=function(e){e.preventDefault();salvarPeca()};
  $("ed-apagar").onclick=apagarPeca;
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("editor").hidden&&!$("dlg-mov").open)fecharEditor()});
}
function abrirEditor(p){
  var vs=p?varsDe(p):[];
  var cores=[];vs.forEach(function(v){if(!cores.some(function(c){return c.nome===v.cor}))cores.push({nome:v.cor,hex:v.cor_hex||"#888888",foto:v.foto_idx})});
  if(!cores.length)cores.push({nome:"",hex:"#888888",foto:null});
  var tams=[];vs.forEach(function(v){if(tams.indexOf(v.tamanho)<0)tams.push(v.tamanho)});
  var grade=p?p.grade:"roupa";if(!tams.length)tams=(GRADES[grade]||GRADES.roupa).slice();
  ED={p:p,fotos:(p&&p.fotos||[]).slice(),cores:cores,tams:tams,vars:{},ocupado:0};
  vs.forEach(function(v){ED.vars[v.cor+"|"+v.tamanho]={id:v.id,sku:v.sku||"",preco:v.preco,estoque:v.estoque,estoque_minimo:v.estoque_minimo,ativo:v.ativo,codigo_barras:v.codigo_barras}});
  $("ed-titulo").textContent=p?"Editar peça":"Nova peça";
  $("ed-nome").value=p?p.titulo:"";$("ed-desc").value=p?p.descricao:"";$("ed-cat").value=p?p.categoria:"";
  $("ed-oc").value=p&&p.ocasiao!=null?String(p.ocasiao):"";
  $("ed-preco").value=p?Number(p.preco).toFixed(2):"";$("ed-antigo").value=p&&p.preco_antigo?Number(p.preco_antigo).toFixed(2):"";
  $("ed-custo").value=p&&p.custo!=null?Number(p.custo).toFixed(2):"";$("ed-peso").value=p&&p.peso_gramas!=null?p.peso_gramas:"";
  $("ed-status").value=p?p.status:"ativo";$("ed-forn").value=p?p.fornecedor:CFG.nome||"";
  $("ed-dest").checked=!!(p&&p.destaque);$("ed-novo").checked=p?!!p.novidade:true;
  $("ed-video").value=p&&p.video||"";$("ed-handle").value=p?p.handle:"";$("ed-shopify").value=p&&p.shopify_id||"";
  var tg=limpar($("ed-tags"));CFG.categorias.concat(["Novidades"]).filter(function(c,i,a){return a.indexOf(c)===i&&c!=="Novidades"}).forEach(function(c){
    tg.append(h("label",{class:"chip"},h("input",{type:"checkbox",value:c,checked:p&&(p.tags||[]).indexOf(c)>=0}),c))});
  $("ed-grade").value=GRADES[grade]&&GRADES[grade].join()===tams.join()?grade:"outro";
  $("ed-tams").value=tams.join(", ");
  $("ed-apagar").hidden=!p;
  desenharFotos();desenharCores();desenharVariantes();
  $("t-gestao").hidden=true;$("editor").hidden=false;scrollTo(0,0);$("ed-nome").focus();
}
function fecharEditor(){if(ED&&ED.ocupado){avisar("Espere terminar o envio das fotos.",true);return}
  $("editor").hidden=true;$("t-gestao").hidden=false;ED=null;avisar("")}
function lerTams(){ED.tams=$("ed-tams").value.split(",").map(function(t){return t.trim().slice(0,20)}).filter(function(t,i,a){return t&&a.indexOf(t)===i});
  if(!ED.tams.length)ED.tams=[""]}
function desenharFotos(){
  var ul=limpar($("ed-fotos"));
  ED.fotos.forEach(function(f,i){
    ul.append(h("li",{},img(f,"Foto "+(i+1)),h("span",{class:"mini",texto:i?"Foto "+(i+1):"Capa"}),
      h("div",{},
        h("button",{type:"button",class:"lk",texto:"←","aria-label":"Mover para a esquerda",disabled:!i,onclick:function(){mover(i,-1)}}),
        h("button",{type:"button",class:"lk",texto:"→","aria-label":"Mover para a direita",disabled:i===ED.fotos.length-1,onclick:function(){mover(i,1)}}),
        h("button",{type:"button",class:"lk perigo",texto:"Tirar","aria-label":"Tirar foto",onclick:function(){ED.fotos.splice(i,1);
          ED.cores.forEach(function(c){if(c.foto===i)c.foto=null;else if(c.foto>i)c.foto--});desenharFotos();desenharCores()}}))));
  });
  if(!ED.fotos.length)ul.append(h("li",{class:"vazio",texto:"Sem fotos ainda."}));
}
function mover(i,d){var f=ED.fotos,j=i+d,x=f[i];f[i]=f[j];f[j]=x;
  ED.cores.forEach(function(c){if(c.foto===i)c.foto=j;else if(c.foto===j)c.foto=i});desenharFotos();desenharCores()}
function desenharCores(){
  var d=limpar($("ed-cores"));
  ED.cores.forEach(function(c,i){
    var sel=h("select",{"aria-label":"Foto que abre ao escolher esta cor",onchange:function(){c.foto=this.value===""?null:+this.value}},h("option",{value:""},"Foto: automática"));
    ED.fotos.forEach(function(_,k){sel.append(h("option",{value:String(k),selected:c.foto===k},"Foto "+(k+1)))});
    d.append(h("div",{class:"cor"},
      h("input",{type:"color",value:c.hex||"#888888","aria-label":"Cor",oninput:function(){c.hex=this.value}}),
      h("input",{type:"text",value:c.nome,placeholder:ED.cores.length>1?"Nome da cor":"Cor (opcional)",maxlength:"40","aria-label":"Nome da cor",
        onchange:function(){var antigo=c.nome;c.nome=this.value.trim();renomearCor(antigo,c.nome);desenharVariantes()}}),
      sel,
      ED.cores.length>1?h("button",{type:"button",class:"lk perigo",texto:"Tirar",onclick:function(){ED.cores.splice(i,1);desenharCores();desenharVariantes()}}):null));
  });
}
function renomearCor(a,b){if(a===b)return;ED.tams.forEach(function(t){var k=a+"|"+t;if(ED.vars[k]&&!ED.vars[b+"|"+t]){ED.vars[b+"|"+t]=ED.vars[k];delete ED.vars[k]}})}
function desenharVariantes(){
  var d=limpar($("ed-variantes"));
  var tb=h("table",{class:"tab"},h("thead",{},h("tr",{},["Cor · Tamanho","Estoque","Avisar com","Preço especial","SKU","No site"].map(function(x){return h("th",{texto:x})}))));
  var bd=h("tbody");tb.append(bd);
  ED.cores.forEach(function(c){ED.tams.forEach(function(t){
    var k=c.nome+"|"+t,v=ED.vars[k];
    if(!v){v=ED.vars[k]={id:null,sku:"",preco:null,estoque:0,estoque_minimo:1,ativo:true}}
    bd.append(h("tr",{},
      h("td",{texto:[c.nome,t].filter(Boolean).join(" · ")||"Único"}),
      h("td",{},v.id?h("span",{class:"num",texto:String(v.estoque)}):h("input",{type:"number",min:"0",max:"99999",step:"1",value:String(v.estoque||0),"aria-label":"Estoque inicial",oninput:function(){v.estoque=Math.max(0,parseInt(this.value,10)||0)}})),
      h("td",{},h("input",{type:"number",min:"0",max:"1000",step:"1",value:String(v.estoque_minimo),"aria-label":"Avisar quando chegar em",oninput:function(){v.estoque_minimo=Math.max(0,parseInt(this.value,10)||0)}})),
      h("td",{},h("input",{type:"number",min:"0.01",max:"99999",step:"0.01",value:v.preco!=null?Number(v.preco).toFixed(2):"",placeholder:"igual",inputmode:"decimal","aria-label":"Preço especial",oninput:function(){v.preco=this.value===""?null:+this.value}})),
      h("td",{},h("input",{type:"text",value:v.sku,maxlength:"60",placeholder:"automático","aria-label":"SKU",oninput:function(){v.sku=this.value.trim()}})),
      h("td",{},h("input",{type:"checkbox",checked:v.ativo,"aria-label":"Mostrar no site",onchange:function(){v.ativo=this.checked}}))));
  })});
  d.append(h("div",{class:"rolar"},tb));
  var sobra=Object.keys(ED.vars).filter(function(k){var v=ED.vars[k],s=k.split("|");return v.id&&!(ED.cores.some(function(c){return c.nome===s[0]})&&ED.tams.indexOf(s.slice(1).join("|"))>=0)});
  if(sobra.length)d.append(h("p",{class:"mini aviso",texto:"Ao salvar, serão apagadas: "+sobra.map(function(k){return k.replace("|"," · ")}).join(", ")+" (o histórico de estoque fica guardado)."}));
}

/* Fotos: reduz no navegador e envia em WebP (foto grande + miniatura) */
function reduzir(file,max,q){return new Promise(function(ok,falha){
  var u=URL.createObjectURL(file),im=new Image();
  im.onload=function(){var e=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");
    c.width=Math.round(im.naturalWidth*e);c.height=Math.round(im.naturalHeight*e);
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    c.toBlob(function(b){b?ok(b):falha(new Error("webp"))},"image/webp",q)};
  im.onerror=function(){URL.revokeObjectURL(u);falha(new Error("imagem"))};im.src=u})}
function nomeArq(){var a=new Uint8Array(8);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
function publica(caminho){return sb.storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl}
function enviarFotos(files){
  files=Array.prototype.slice.call(files||[]).filter(function(f){return /^image\//.test(f.type)}).slice(0,12);
  if(!files.length)return;ED.ocupado++;avisar("Enviando "+files.length+" foto(s)...");
  var pasta=CFG.loja+"/"+(ED.p?ED.p.id:"novas")+"/";
  Promise.all(files.map(function(f){var n=nomeArq()+".webp";
    return Promise.all([reduzir(f,1400,.82),reduzir(f,480,.74)]).then(function(b){
      return sb.storage.from(BUCKET).upload(pasta+n,b[0],{contentType:"image/webp",cacheControl:"31536000"}).then(function(r){
        if(r.error)throw r.error;
        return sb.storage.from(BUCKET).upload(pasta+"t/"+n,b[1],{contentType:"image/webp",cacheControl:"31536000"});
      }).then(function(r){if(r.error)throw r.error;return publica(pasta+n)})})
  })).then(function(urls){if(!ED)return;ED.fotos=ED.fotos.concat(urls);desenharFotos();desenharCores();avisar(urls.length+" foto(s) enviada(s). Lembre de salvar a peça.")})
  .catch(function(){avisar("Não foi possível enviar as fotos. Confira a internet e tente de novo.",true)})
  .finally(function(){if(ED)ED.ocupado--})}
function enviarVideo(f){
  if(!f)return;if(f.type!=="video/mp4"){avisar("Use um vídeo MP4.",true);return}
  if(f.size>25*1024*1024){avisar("Vídeo muito grande (máximo 25 MB).",true);return}
  ED.ocupado++;avisar("Enviando vídeo...");var c=CFG.loja+"/"+(ED.p?ED.p.id:"novas")+"/"+nomeArq()+".mp4";
  sb.storage.from(BUCKET).upload(c,f,{contentType:"video/mp4",cacheControl:"31536000"}).then(function(r){
    if(r.error)throw r.error;$("ed-video").value=publica(c);avisar("Vídeo enviado. Lembre de salvar a peça.")})
  .catch(function(){avisar("Não foi possível enviar o vídeo.",true)}).finally(function(){if(ED)ED.ocupado--})}

function num(id){var v=$(id).value.trim().replace(",",".");return v===""?null:Math.round(parseFloat(v)*100)/100}
function salvarPeca(){
  if(ED.ocupado){avisar("Espere terminar o envio.",true);return}
  lerTams();
  var titulo=$("ed-nome").value.trim(),preco=num("ed-preco"),antigo=num("ed-antigo"),custo=num("ed-custo");
  var handle=($("ed-handle").value.trim()||slug(titulo)).slice(0,120);
  var erros=[];
  if(titulo.length<2)erros.push("o nome");if(!(preco>0&&preco<100000))erros.push("o preço");
  if(antigo!=null&&!(antigo>preco))erros.push("o preço antigo (precisa ser maior que o preço)");
  if(!$("ed-cat").value.trim())erros.push("a categoria");
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(handle))erros.push("o handle");
  var nomes=ED.cores.map(function(c){return c.nome});
  if(nomes.some(function(n,i){return nomes.indexOf(n)!==i}))erros.push("as cores (nomes repetidos)");
  if(ED.cores.length>1&&nomes.some(function(n){return !n}))erros.push("o nome de cada cor");
  var vid=$("ed-video").value.trim();if(vid&&!urlFoto(vid))erros.push("o vídeo (endereço inválido)");
  if(erros.length){avisar("Confira "+erros.join(", ")+".",true);return}
  var peso=$("ed-peso").value===""?null:parseInt($("ed-peso").value,10);
  var dados={handle:handle,titulo:titulo,descricao:$("ed-desc").value.trim(),categoria:$("ed-cat").value.trim(),
    tags:Array.prototype.map.call($("ed-tags").querySelectorAll("input:checked"),function(x){return x.value}),
    fornecedor:$("ed-forn").value.trim(),ocasiao:$("ed-oc").value===""?null:+$("ed-oc").value,
    destaque:$("ed-dest").checked,novidade:$("ed-novo").checked,preco:preco,preco_antigo:antigo,custo:custo,peso_gramas:peso,
    grade:$("ed-grade").value==="outro"?(ED.p?ED.p.grade:"roupa"):$("ed-grade").value,video:vid||null,fotos:ED.fotos,status:$("ed-status").value,
    shopify_id:$("ed-shopify").value.trim()||null};
  var b=$("ed-salvar");b.disabled=true;avisar("Salvando...");
  var prom=ED.p?sb.from("loja_produtos").update(dados).eq("id",ED.p.id).select("id").single()
    :sb.from("loja_produtos").insert(Object.assign({loja:CFG.loja,ordem:D.produtos.reduce(function(m,p){return Math.max(m,p.ordem)},0)+1},dados)).select("id").single();
  prom.then(function(r){
    if(r.error)throw r;
    return salvarVariantes(r.data.id,handle);
  }).then(function(){$("editor").hidden=true;$("t-gestao").hidden=false;ED=null;return carregar("Peça salva: "+titulo+".")})
  .catch(function(r){avisar(erroBanco(r),true)}).finally(function(){b.disabled=false});
}
function salvarVariantes(pid,handle){
  var novas=[],muda=[],ordem=0,manter={};
  ED.cores.forEach(function(c,ci){ED.tams.forEach(function(t,ti){
    var v=ED.vars[c.nome+"|"+t];ordem=ci*100+ti;
    var sku=v.sku||(CFG.loja.slice(0,3).toUpperCase()+"-"+String(pid).padStart(3,"0")+"-"+(slug(c.nome).replace(/-/g,"").slice(0,4).toUpperCase()||"UN")+(t?"-"+slug(t).replace(/-/g,"").toUpperCase():""));
    var d={cor:c.nome,cor_hex:/^#[0-9a-f]{6}$/i.test(c.hex)?c.hex:null,foto_idx:c.foto,tamanho:t,sku:sku,preco:v.preco>0?v.preco:null,estoque_minimo:v.estoque_minimo,ativo:v.ativo,ordem:ordem};
    if(v.id){manter[v.id]=1;muda.push(sb.from("loja_variantes").update(d).eq("id",v.id))}
    else novas.push(Object.assign({produto_id:pid,loja:CFG.loja,estoque:v.estoque||0},d));
  })});
  var apagar=Object.keys(ED.vars).map(function(k){return ED.vars[k].id}).filter(function(id){return id&&!manter[id]});
  /* apaga primeiro (libera cor/tamanho renomeados), depois atualiza, depois cria */
  return (apagar.length?sb.from("loja_variantes").delete().in("id",apagar):Promise.resolve({})).then(function(r){
    if(r.error)throw r;return Promise.all(muda)}).then(function(rs){
    rs.forEach(function(r){if(r.error)throw r});
    return novas.length?sb.from("loja_variantes").insert(novas):{}}).then(function(r){if(r.error)throw r});
}
function apagarPeca(){
  var p=ED.p;if(!p)return;
  if(!confirm("Apagar \""+p.titulo+"\" de vez? Para só esconder do site, mude a Situação para Rascunho."))return;
  sb.from("loja_produtos").delete().eq("id",p.id).select("id").then(function(r){
    if(r.error||!r.data.length){avisar(erroBanco(r,"Não foi possível apagar."),true);return}
    $("editor").hidden=true;$("t-gestao").hidden=false;ED=null;carregar("Peça apagada.")})}

/* ---------------- Estoque ---------------- */
function desenharEstoque(){
  var q=$("busca-est").value.trim().toLowerCase(),f=$("f-est").value,box=limpar($("tabela-estoque"));
  $("contagem-barra").hidden=!CONTANDO;$("contagem").hidden=CONTANDO;
  var ps=D.produtos.filter(function(p){return p.status!=="arquivado"});
  var tot=0;
  ps.forEach(function(p){
    var vs=varsDe(p).filter(function(v){
      if(f==="baixo"&&!baixo(v))return false;if(f==="zero"&&v.estoque)return false;
      return !q||(p.titulo+" "+v.cor+" "+v.tamanho+" "+(v.sku||"")).toLowerCase().indexOf(q)>=0});
    if(!vs.length)return;tot+=vs.length;
    var g=h("div",{class:"grupo"},h("div",{class:"grupo-topo"},img((p.fotos||[])[0],""),h("h3",{texto:p.titulo}),h("span",{class:"mini",texto:totalEst(p)+" un."})));
    vs.forEach(function(v){
      var linha=h("div",{class:"item"+(v.estoque?(baixo(v)?" aviso":""):" nao")+(v.ativo?"":" inativo")},
        h("span",{class:"var",texto:nomeVar(v)+(v.ativo?"":" (fora do site)")}),h("span",{class:"mini sku",texto:v.sku||""}),
        CONTANDO?h("input",{type:"number",min:"0",max:"99999",step:"1",value:String(v.estoque),"data-v":String(v.id),"data-antes":String(v.estoque),"aria-label":"Contagem de "+p.titulo+" "+nomeVar(v)})
          :h("b",{class:"num",texto:String(v.estoque)}),
        CONTANDO?null:h("span",{class:"botoes"},
          h("button",{type:"button",class:"mini-btn",texto:"+ Entrada",onclick:function(){abrirMov(v,"entrada")}}),
          h("button",{type:"button",class:"mini-btn",texto:"− Venda",disabled:!v.estoque,onclick:function(){abrirMov(v,"venda")}}),
          h("button",{type:"button",class:"mini-btn",texto:"Ajustar",onclick:function(){abrirMov(v,"ajuste")}})));
      g.append(linha)});
    box.append(g);
  });
  if(!tot)box.append(h("p",{class:"vazio",texto:"Nada encontrado."}));
  carregarMovimentos();
}
function carregarMovimentos(){
  sb.from("loja_movimentos").select("descricao,tipo,quantidade,estoque_depois,motivo,email,em").eq("loja",CFG.loja).order("em",{ascending:false}).limit(60).then(function(r){
    var ul=limpar($("movimentos"));
    if(r.error||!r.data.length){ul.append(h("li",{texto:"Nenhum movimento ainda."}));return}
    var N={entrada:"Entrada",venda:"Venda",ajuste:"Ajuste",devolucao:"Devolução",perda:"Perda",inicial:"Estoque inicial"};
    r.data.forEach(function(m){ul.append(h("li",{},h("span",{class:"mini",texto:data(m.em)}),
      h("b",{class:m.quantidade<0?"nao":"ok",texto:" "+(m.quantidade>0?"+":"")+m.quantidade+" "}),
      N[m.tipo]+" · "+m.descricao+" → "+m.estoque_depois+" un."+(m.motivo?" ("+m.motivo+")":"")+(m.email?" · "+m.email:"")))});
  })}
var MOV=null;
function prepararMov(){
  var dlg=$("dlg-mov");
  $("mov-tipo").onchange=function(){$("mov-qtd-rotulo").firstChild.textContent=this.value==="ajuste"?"Quantidade certa agora":"Quantidade"};
  $("f-mov").onsubmit=function(e){
    if(e.submitter&&e.submitter.value==="cancelar")return;
    e.preventDefault();var t=$("mov-tipo").value,q=parseInt($("mov-qtd").value,10);
    if(!(q>=0&&q<=10000)||(t!=="ajuste"&&!q)){avisar("Quantidade inválida.",true);return}
    var b=$("mov-ok");b.disabled=true;
    sb.rpc("movimentar_estoque",{p_variante:MOV.id,p_tipo:t,p_qtd:q,p_motivo:$("mov-motivo").value.trim()||null}).then(function(r){
      if(r.error){avisar(erroBanco(r),true);return}
      MOV.estoque=r.data;dlg.close();avisar("Estoque salvo: "+prodDe(MOV).titulo+" · "+nomeVar(MOV)+" agora tem "+r.data+" un.");resumo();desenharEstoque()})
    .finally(function(){b.disabled=false})};
}
function abrirMov(v,tipo){MOV=v;$("mov-item").textContent=prodDe(v).titulo+" · "+nomeVar(v)+" · hoje: "+v.estoque+" un.";
  $("mov-tipo").value=tipo;$("mov-tipo").onchange.call($("mov-tipo"));$("mov-qtd").value=tipo==="ajuste"?v.estoque:"";$("mov-motivo").value="";
  $("dlg-mov").showModal();$("mov-qtd").focus()}
function salvarContagem(){
  var ins=Array.prototype.filter.call($("tabela-estoque").querySelectorAll("input[data-v]"),function(i){return i.value!==""&&+i.value!==+i.dataset.antes});
  if(!ins.length){CONTANDO=false;desenharEstoque();avisar("Nada mudou.");return}
  if(ins.some(function(i){return !(+i.value>=0&&+i.value<=10000&&Number.isInteger(+i.value))})){avisar("Confira os números (inteiros, de 0 a 10000).",true);return}
  var b=$("salvar-contagem");b.disabled=true;avisar("Salvando "+ins.length+" item(ns)...");
  var erros=0;
  ins.reduce(function(pr,i){return pr.then(function(){
    return sb.rpc("movimentar_estoque",{p_variante:+i.dataset.v,p_tipo:"ajuste",p_qtd:+i.value,p_motivo:"Contagem"}).then(function(r){if(r.error)erros++})})},Promise.resolve())
  .then(function(){CONTANDO=false;if(erros){avisar(erros+" item(ns) não foram salvos. Confira e tente de novo.",true);return carregar().then(function(){avisar(erros+" item(ns) não foram salvos. Confira e tente de novo.",true)})}return carregar("Contagem salva: "+ins.length+" item(ns) ajustado(s).")})
  .finally(function(){b.disabled=false});
}

/* ---------------- Pedidos ---------------- */
function carregarPedidos(){
  var st=$("f-pedidos").value,ul=limpar($("pedidos"));ul.append(h("li",{class:"vazio",texto:"Carregando..."}));
  sb.from("loja_pedidos").select("*").eq("loja",CFG.loja).eq("status",st).order("criado_em",{ascending:false}).limit(100).then(function(r){
    limpar(ul);
    if(r.error){ul.append(h("li",{class:"vazio",texto:erroBanco(r,"Erro ao carregar os pedidos.")}));return}
    if(!r.data.length){ul.append(h("li",{class:"vazio",texto:st==="novo"?"Nenhum pedido novo.":"Nada aqui ainda."}));return}
    r.data.forEach(function(pe){
      var itens=(pe.itens||[]).map(function(i){
        var v=D.variantes.filter(function(x){return x.id===i.variante_id})[0];
        return h("li",{},i.qtd+"x "+i.titulo+" ("+[i.cor,i.tamanho].filter(Boolean).join(" · ")+") · "+moeda(i.preco*i.qtd),
          st==="novo"&&v?h("span",{class:"mini"+(v.estoque<i.qtd?" nao":""),texto:" · tem "+v.estoque+" un."}):null)});
      ul.append(h("li",{class:"pedido"},
        h("div",{},h("h3",{texto:"Pedido "+pe.codigo}),h("p",{class:"mini",texto:data(pe.criado_em)+(pe.resolvido_por?" · "+(pe.status==="confirmado"?"vendido":"cancelado")+" por "+pe.resolvido_por:"")}),
          h("ul",{class:"itens"},itens),h("b",{texto:"Total "+moeda(pe.total)})),
        st==="novo"?h("div",{class:"acoes"},
          h("button",{class:"btn",type:"button",texto:"Confirmar venda",onclick:function(){resolver(pe,"confirmado",this)}}),
          h("button",{class:"lk perigo",type:"button",texto:"Cancelar",onclick:function(){resolver(pe,"cancelado",this)}})):null));
    });
  })}
function resolver(pe,st,b){
  if(st==="cancelado"&&!confirm("Cancelar o pedido "+pe.codigo+"? O estoque não muda."))return;
  b.disabled=true;
  sb.rpc("resolver_pedido",{p_pedido:pe.id,p_status:st}).then(function(r){
    if(r.error){avisar(erroBanco(r),true);b.disabled=false;return}
    carregar(st==="confirmado"?"Venda do pedido "+pe.codigo+" confirmada: estoque atualizado.":"Pedido "+pe.codigo+" cancelado.")})}

/* ---------------- Histórico ---------------- */
function carregarHistorico(){
  sb.from("loja_historico").select("acao,detalhe,email,em").eq("loja",CFG.loja).order("em",{ascending:false}).limit(80).then(function(r){
    var ul=limpar($("historico"));
    if(r.error||!r.data.length){ul.append(h("li",{texto:"Nenhuma mudança ainda."}));return}
    var A={criou:"Criou",editou:"Editou",apagou:"Apagou"};
    r.data.forEach(function(x){ul.append(h("li",{},h("span",{class:"mini",texto:data(x.em)+" "}),(A[x.acao]||x.acao)+": "+(x.detalhe||"")+(x.email?" · "+x.email:"")))});
  })}

/* ---------------- Shopify ---------------- */
function paraShopify(){
  var todos=$("sh-rascunho").checked;
  return D.produtos.filter(function(p){return todos||p.status==="ativo"}).map(function(p){
    return Object.assign({},p,{variantes:varsDe(p)})});
}
function infoShopify(){var l=paraShopify();$("sh-info").textContent=l.length+" peças, "+l.reduce(function(s,p){return s+p.variantes.filter(function(v){return v.ativo}).length},0)+" variantes (cor e tamanho) com estoque."}
function baixar(nome,texto){var a=h("a",{download:nome,href:URL.createObjectURL(new Blob([texto],{type:"text/csv;charset=utf-8"}))});
  document.body.append(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)}
function hoje(){return new Date().toISOString().slice(0,10)}
function baixarShopify(){baixar("shopify-produtos-"+CFG.loja+"-"+hoje()+".csv",ShopifyCSV.csv(paraShopify(),CFG.site||location.origin+"/"))}
function baixarEstoque(){
  var l=[["Peça","Cor","Tamanho","SKU","Estoque","Avisar com","Preço","Custo","Situação"]];
  D.produtos.forEach(function(p){varsDe(p).forEach(function(v){l.push([p.titulo,v.cor,v.tamanho,v.sku||"",v.estoque,v.estoque_minimo,
    Number(v.preco!=null?v.preco:p.preco).toFixed(2).replace(".",","),p.custo!=null?Number(p.custo).toFixed(2).replace(".",","):"",
    p.status==="ativo"&&v.ativo?"No site":"Fora do site"])})});
  baixar("estoque-"+CFG.loja+"-"+hoje()+".csv","﻿"+l.map(function(x){return x.map(function(c){c=String(c);if(/^[=+\-@]/.test(c))c="'"+c;return /[";\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(";")}).join("\r\n"))}

seguir();
})();
