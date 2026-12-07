/* Painel da loja: login com senha + código do celular (TOTP), liga/desliga peças e troca preços.
   A segurança de verdade está no banco (regras RLS): sem senha + código e sem estar na lista
   de admins da loja, o banco recusa qualquer mudança, mesmo que alguém mexa neste código. */
(function(){
"use strict";
var CFG=window.PAINEL||{};
var $=function(id){return document.getElementById(id)};
var telas=["t-desligado","t-login","t-codigo","t-cadastrar","t-nova-senha","t-pecas"];
function mostrar(id){telas.forEach(function(t){$(t).hidden=t!==id});$("sair").hidden=id==="t-login"||id==="t-desligado";avisar("");var f=$(id).querySelector("input");if(f)f.focus()}
function avisar(msg,erro){var a=$("aviso");a.textContent=msg||"";a.className="aviso"+(erro?" erro":"")}
function ocupado(form,sim){var b=form.querySelector("button[type=submit]");if(b)b.disabled=sim}
var moeda=function(v){return Number(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})};

document.body.className=CFG.loja||"";
$("titulo").textContent="Painel · "+(CFG.nome||"Loja");
if(!CFG.url||!CFG.chave||!window.supabase){mostrar("t-desligado");return}

/* sessão só nesta aba: fechou a aba, precisa entrar de novo */
var sb=window.supabase.createClient(CFG.url,CFG.chave,{auth:{storage:window.sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce"}});
var recuperando=false,fatorNovo=null,PECAS=[];

/* sai sozinho depois de 20 minutos parado */
var parado;function zerar(){clearTimeout(parado);parado=setTimeout(function(){sair("Você saiu por ficar 20 minutos sem usar.")},20*60*1000)}
["click","keydown","touchstart"].forEach(function(e){document.addEventListener(e,zerar,{passive:true})});

function sair(msg){clearTimeout(parado);sb.auth.signOut().finally(function(){PECAS=[];$("lista").textContent="";mostrar("t-login");if(msg)avisar(msg)})}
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

function entrarNaLoja(){
  return sb.from("admins").select("loja").eq("loja",CFG.loja).then(function(r){
    if(r.error||!r.data||!r.data.length){sair("Esta conta não tem acesso a esta loja.");return}
    mostrar("t-pecas");carregar();
  });
}

function carregar(){
  avisar("Carregando peças...");
  sb.from("produtos").select("id,nome,foto,categoria,disponivel,preco").eq("loja",CFG.loja).order("ordem").then(function(r){
    if(r.error){avisar("Erro ao carregar as peças.",true);return}
    PECAS=r.data;avisar("");desenhar();historico();
  });
}

function desenhar(){
  var q=$("busca").value.trim().toLowerCase(),fl=$("filtro").value,ul=$("lista");
  ul.textContent="";
  var l=PECAS.filter(function(p){return(!q||p.nome.toLowerCase().indexOf(q)>=0)&&(fl===""||String(+p.disponivel)===fl)});
  var disp=PECAS.filter(function(p){return p.disponivel}).length;
  $("contagem").textContent=disp+" disponíveis · "+(PECAS.length-disp)+" esgotadas";
  l.forEach(function(p){ul.appendChild(linha(p))});
}
$("busca").oninput=desenhar;$("filtro").onchange=desenhar;

function linha(p){
  var li=document.createElement("li");li.className="peca"+(p.disponivel?"":" esgotada");
  var img=document.createElement("img");img.alt="";img.loading="lazy";
  if(p.foto&&/^assets\/[\w\/.-]+$/.test(p.foto))img.src=p.foto;
  var meio=document.createElement("div");
  var h=document.createElement("h3");h.textContent=p.nome;
  var pr=document.createElement("label");pr.className="preco";
  var inp=document.createElement("input");inp.type="number";inp.min="1";inp.max="99999";inp.step="0.01";inp.inputMode="decimal";
  inp.value=p.preco!=null?Number(p.preco).toFixed(2):"";inp.setAttribute("aria-label","Preço de "+p.nome);
  var sv=document.createElement("button");sv.className="lk";sv.type="button";sv.textContent="Salvar preço";sv.hidden=true;
  inp.oninput=function(){sv.hidden=false};
  inp.onkeydown=function(e){if(e.key==="Enter")sv.click()};
  sv.onclick=function(){
    var v=Math.round(parseFloat(String(inp.value).replace(",","."))*100)/100;
    if(!(v>0&&v<100000)){avisar("Preço inválido.",true);return}
    salvar(p,{preco:v},function(){sv.hidden=true;avisar("Preço de "+p.nome+": "+moeda(v))});
  };
  pr.append("R$ ",inp,sv);
  meio.append(h,pr);
  var ch=document.createElement("button");ch.type="button";ch.className="chave";ch.setAttribute("role","switch");
  ch.setAttribute("aria-checked",String(p.disponivel));ch.textContent=p.disponivel?"Disponível":"Esgotada";
  ch.onclick=function(){ch.disabled=true;
    salvar(p,{disponivel:!p.disponivel},function(){avisar(p.nome+(p.disponivel?" voltou a ficar disponível.":" marcada como esgotada."))},function(){ch.disabled=false})};
  li.append(img,meio,ch);
  return li;
}

function salvar(p,mud,ok,fim){
  sb.from("produtos").update(mud).eq("loja",CFG.loja).eq("id",p.id).select("id,disponivel,preco").then(function(r){
    if(r.error||!r.data||!r.data.length){
      avisar("Não foi salvo. Sua sessão pode ter vencido: saia e entre de novo.",true);
    }else{p.disponivel=r.data[0].disponivel;p.preco=r.data[0].preco;desenhar();ok&&ok();historico()}
    fim&&fim();
  });
}

function historico(){
  sb.from("historico").select("produto_id,campo,antes,depois,email,em").eq("loja",CFG.loja).order("em",{ascending:false}).limit(30).then(function(r){
    var ul=$("historico");ul.textContent="";
    if(r.error||!r.data.length){var v=document.createElement("li");v.textContent="Nenhuma mudança ainda.";ul.appendChild(v);return}
    r.data.forEach(function(x){
      var p=PECAS.filter(function(k){return k.id===x.produto_id})[0],nome=p?p.nome:"Peça "+x.produto_id;
      var o=x.campo==="disponivel"?(x.depois==="true"?"ficou disponível":"ficou esgotada"):"preço "+moeda(x.antes)+" → "+moeda(x.depois);
      var li=document.createElement("li");
      li.textContent=new Date(x.em).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})+" · "+nome+": "+o+" ("+(x.email||"?")+")";
      ul.appendChild(li);
    });
  });
}

seguir();
})();
