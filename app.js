const I18N=window.I18N;
const $=id=>document.getElementById(id);
const LOCALES={pt:'pt-BR',en:'en-US',es:'es-ES',fr:'fr-FR',de:'de-DE',ja:'ja-JP',zh:'zh-CN',ar:'ar-EG',hi:'hi-IN'};
let LANG='pt'; const nodes=[];
(function collect(){const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(n.parentElement.closest('script,style,#lang'))continue;const key=n.nodeValue.replace(/\s+/g,' ').trim();if(key)nodes.push({n,orig:n.nodeValue,key});}})();
const attrs=[];document.querySelectorAll('[placeholder],[aria-label]').forEach(el=>{['placeholder','aria-label'].forEach(a=>{if(el.hasAttribute(a))attrs.push({el,a,orig:el.getAttribute(a)})});});
const metaDesc=document.querySelector('meta[name="description"]');const metaOrig=metaDesc.content;
function t(key){return LANG==='pt'?key:(I18N[LANG]&&I18N[LANG][key])||key}
function money(v){return new Intl.NumberFormat(LOCALES[LANG],{style:'currency',currency:'BRL',maximumFractionDigits:2}).format(v)}
function money0(v){return new Intl.NumberFormat(LOCALES[LANG],{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(v)}
function formatPrices(text){return text.replace(/R\$\s?([\d.]+)(?:,(\d{2}))?(\/mês)?/g,(m,int,dec,per)=>{const val=parseFloat(int.replace(/\./g,'')+(dec?'.'+dec:''));return money(val)+(per?'/'+t('por mês'):'');});}
function applyLang(lang){LANG=I18N[lang]||lang==='pt'?lang:'pt';document.documentElement.lang=LOCALES[LANG];document.documentElement.dir=LANG==='ar'?'rtl':'ltr';$('lang').value=LANG;$('lang').setAttribute('aria-label',t('Idioma'));try{localStorage.setItem('tc-lang',LANG)}catch(e){}
 nodes.forEach(({n,orig,key})=>{let translated=t(key);if(translated===key){translated=key.replace('+ maior entre','+ '+t('maior entre')).replace(/^(\d+(?:,\d+)?%) da economia verificada$/,'$1 '+t('da economia verificada')).replace(', com teto contratual.',', '+t('com teto contratual.'));translated=formatPrices(translated);}const lead=orig.match(/^\s*/)[0],trail=orig.match(/\s*$/)[0];n.nodeValue=lead+translated+trail;});
 attrs.forEach(({el,a,orig})=>{el.setAttribute(a,orig==='Nome da empresa'||orig==='Idioma'?t(orig):orig)});metaDesc.content=t(metaOrig);calc();}
function calc(){const gasto=Math.max(0,Number($('gasto').value)||0),pct=Number($('pct').value)||0,eco=gasto*pct/100;$('pctLabel').textContent=pct+'%';$('eco').textContent=money0(eco)+'/'+t('por mês');$('taxas').textContent=`${t('Sem Nó')}: ${money(Math.max(19.70,eco*.02))}/${t('por mês')}. ${t('Com Nó consentido')}: ${money(Math.max(9.70,eco*.015))}/${t('por mês')}.`;}
$('gasto').addEventListener('input',calc);$('pct').addEventListener('input',calc);
document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.scroll).scrollIntoView({behavior:'smooth'})));
$('form').addEventListener('submit',e=>{e.preventDefault();const r=$('resposta'),email=$('email').value.trim(),faixa=$('faixa').value;if(!faixa){r.className='error';r.textContent=t('Selecione o gasto mensal aproximado.');return}if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){r.className='error';r.textContent=t('Confira o e-mail digitado.');return}r.className='ok';r.textContent=faixa==='baixo'?t('Com menos de R$2 mil/mês, provavelmente não compensa. Seremos honestos antes de vender.'):t('Próximo passo: auditoria gratuita de 7 dias em modo sombra, após aprovação e contrato. Nada foi enviado nesta demonstração.')});

const providerSelect=$('provider'),customWrap=$('customWrap');
function syncProvider(){customWrap.hidden=providerSelect.value!=='custom';document.querySelectorAll('.provider').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.provider===providerSelect.value)))}
document.querySelectorAll('.provider').forEach(b=>b.addEventListener('click',()=>{providerSelect.value=b.dataset.provider;syncProvider();$('apiKey').focus()}));
providerSelect.addEventListener('change',syncProvider);syncProvider();
$('connectForm').addEventListener('submit',async e=>{e.preventDefault();const st=$('connectStatus'),btn=$('connectBtn'),key=$('apiKey').value.trim();
 if(!$('connectConsent').checked){st.className='error';st.textContent=t('Autorize testar e guardar a chave em cofre.');return}
 if(key.length<16||/\s/.test(key)){st.className='error';st.textContent=t('Cole uma chave válida, sem espaços.');return}
 if(providerSelect.value==='custom'&&!/^https:\/\//i.test($('customBase').value.trim())){st.className='error';st.textContent=t('Informe um endpoint HTTPS público.');return}
 btn.disabled=true;st.className='';st.textContent=t('Conectando com segurança…');
 try{
  if(location.protocol!=='https:'||['localhost','127.0.0.1'].includes(location.hostname))throw new Error('backend_not_published');
  const r=await fetch('/api/connect-agent',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider:providerSelect.value,api_key:key,custom_base_url:$('customBase').value.trim()})});
  const data=await r.json().catch(()=>({}));
  if(!r.ok||!data.ok)throw new Error(data.status||'provider_error');
  st.className='ok';st.textContent=t('Conexão confirmada. Chave guardada no cofre.');
 }catch(err){st.className='error';st.textContent=err.message==='backend_not_published'?t('Backend de conexão ainda não publicado. Sua chave foi apagada e nada foi salvo.'):t('Chave inválida, restrita ou sem quota. Confira no console oficial.');}
 finally{$('apiKey').value='';btn.disabled=false;}
});
$('lang').addEventListener('change',e=>applyLang(e.target.value));
(function init(){const q=new URLSearchParams(location.search).get('lang');let saved=null;try{saved=localStorage.getItem('tc-lang')}catch(e){}const nav=(navigator.language||'pt').slice(0,2).toLowerCase();applyLang(q||saved||(I18N[nav]||nav==='pt'?nav:'en'));})();

// --- aizimov hardening: moved inline handlers (CSP script-src 'self') ---
document.querySelectorAll('[data-oauth]').forEach(btn=>btn.addEventListener('click',async()=>{
  const p=btn.dataset.oauth;btn.disabled=true;
  try{const r=await fetch('https://trustless-computer-api-elron2.vercel.app/api/oauth/'+p+'/start');const d=await r.json().catch(()=>({}));
    if(d.authorization_url&&/^https:\/\/accounts\.google\.com\//.test(d.authorization_url)){location.href=d.authorization_url;return}
    alert(d.message?d.message+' '+(d.next_step||''):'OAuth '+p+': configuração do titular pendente ('+((d.missing||[]).join(', '))+')');
  }catch(e){alert('OAuth '+p+': backend indisponível; use chave API do cliente.')}finally{btn.disabled=false}
}));
(function(){var m={windows:['downloads/trustless-node-windows.zip','Baixar para Windows','Extraia o ZIP e execute install.ps1 com PowerShell. Requer Python 3.'],linux:['downloads/trustless-node-linux.tar.gz','Baixar para Linux','Extraia e rode: sh install.sh. Requer Python 3.'],macos:['downloads/trustless-node-macos.tar.gz','Baixar para macOS','Extraia e no Terminal rode: sh install.sh. Requer Python 3.'],android:['downloads/trustless-node-android.zip','Baixar para Android','Instale Termux (F-Droid), pkg install python curl unzip, extraia e rode sh install.sh. Sem root.']};var sel=document.getElementById('osSelect'),a=document.getElementById('osDownload'),h=document.getElementById('osHelp');if(!sel||!a)return;var ua=(navigator.userAgent||'').toLowerCase();sel.value=ua.includes('android')?'android':ua.includes('mac')?'macos':ua.includes('linux')?'linux':'windows';function upd(){var v=m[sel.value];a.href=v[0];a.textContent=v[1];h.textContent=v[2];}sel.addEventListener('change',upd);upd();})();
document.querySelectorAll('[data-provider-jump]').forEach(a=>a.addEventListener('click',()=>{const b=document.querySelector('.provider[data-provider="'+a.dataset.providerJump+'"]');if(b)b.click()}));
document.getElementById('connectKalel')?.addEventListener('click',e=>{e.preventDefault();alert('KaLel conectado ao Trustless Computer. Escolha Com Nó ou Sem Nó para ativar.');document.getElementById('inicio-rapido').scrollIntoView({behavior:'smooth'})});
document.getElementById('copyMusePrompt')?.addEventListener('click',async()=>{const base=location.origin+location.pathname.replace(/[^/]*$/,'');const prompt='Conecte meu agente ao Trustless Computer / aizimov para economizar tokens com prova. Leia '+base+'agent.json, '+base+'openapi.json e '+base+'llms.txt. Mostre preços, limites e forma de pagamento antes de contratar; só contrate com minha autorização expressa e libere após pagamento confirmado. Nunca envie senha, código ou chave por chat.';const st=document.getElementById('copyMuseStatus');try{await navigator.clipboard.writeText(prompt);st.textContent='Pedido copiado. Cole no seu Muse ou fale pelo Muse Charm.'}catch(e){st.textContent=prompt}});
