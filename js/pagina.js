/* Comportamentos usados na bio e no site. */
(function(){
  var C=CLIENTE,R=document.currentScript.src.replace(/js\/[^\/]*$/,''),D=document,$=function(s,e){return(e||D).querySelector(s)},$$=function(s,e){return[].slice.call((e||D).querySelectorAll(s))};
  var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches,padrao='Olá! Gostaria de agendar uma consulta com a Dra. Carol Haneda!';
  function zap(m){return C.whatsappNumero?'https://wa.me/'+C.whatsappNumero+'?text='+encodeURIComponent(m):C.whatsappLink}
  function aviso(t){var e=$('.aviso');e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(function(){e.classList.remove('on')},6000)}
  function enviar(m){ // o link curto do WhatsApp não aceita texto: copia a escolha para a pessoa colar
    if(!C.whatsappNumero&&navigator.clipboard)navigator.clipboard.writeText(m).then(function(){aviso('Sua escolha foi copiada. É só colar na conversa.')},function(){});
    window.open(zap(m),'_blank','noopener')}
  $$('[data-zap]').forEach(function(a){a.href=zap(a.dataset.zap||padrao);a.target='_blank';a.rel='noopener'});
  $$('[data-link]').forEach(function(a){a.href=C[a.dataset.link];a.target='_blank';a.rel='noopener'});
  $$('[data-campo]').forEach(function(e){var v=C[e.dataset.campo];if(v)e.textContent=v;else e.hidden=true});

  // abertura
  var ab=$('.abre');if(ab)setTimeout(function(){ab.classList.add('fora');D.body.classList.add('pronto')},calmo?0:1500);else D.body.classList.add('pronto');
  var foto=$('.retrato .foto');if(foto)Gravura($('.retrato canvas'),foto,calmo?0:1350);

  // títulos: cada palavra entra saindo do desfoque
  $$('[data-pal]').forEach(function(h){var n=0;(function anda(e){[].slice.call(e.childNodes).forEach(function(k){
    if(k.nodeType===3){var f=D.createDocumentFragment();k.textContent.split(/(\s+)/).forEach(function(p){if(!p.trim()){f.append(p);return}var s=D.createElement('span');s.className='pal';s.style.setProperty('--n',n++);s.textContent=p;f.append(s)});e.replaceChild(f,k)}
    else if(k.nodeType===1&&k.tagName!=='BR')anda(k)})})(h)});

  // antes e depois
  var tpl=function(k,n){return '<div class="comp" data-n="'+n+'"><img src="'+R+k.antes+'" alt="Antes, caso '+(n+1)+'" loading="lazy"><img class="d" src="'+R+k.depois+'" alt="Depois, caso '+(n+1)+'" loading="lazy"><span class="tag">Antes</span><span class="tag dd">Depois</span><i></i><input type="range" min="0" max="100" value="50" aria-label="Comparar antes e depois do caso '+(n+1)+'"></div>'};
  function pos(c,v){$('input',c).value=v;c.style.setProperty('--x',v+'%')}
  function passeia(c){c.mexeu=0;if(calmo)return pos(c,50);var t0=performance.now();(function f(t){if(c.mexeu)return;var k=Math.max(0,(t-t0)/2600);if(k>=1)return pos(c,50);pos(c,50+40*Math.sin(k*Math.PI*2)*(1-k*.45));requestAnimationFrame(f)})(t0)}
  var ad=$('.casos');if(ad){
    ad.innerHTML=C.casos.map(tpl).join('');var cs=$$('.comp',ad),at=0,mi=$('.minis'),ct=$('.conta');
    cs.forEach(function(c){$('input',c).oninput=function(){c.mexeu=1;pos(c,this.value)}});
    C.casos.forEach(function(k,n){var b=D.createElement('button');b.type='button';b.setAttribute('aria-label','Ver caso '+(n+1));b.innerHTML='<img src="'+R+k.depois+'" alt="" loading="lazy">';b.onclick=function(){vai(n)};mi.append(b)});
    function vai(n,q){at=(n+cs.length)%cs.length;cs.forEach(function(c,i){c.classList.toggle('at',i===at)});$$('button',mi).forEach(function(b,i){b.setAttribute('aria-pressed',i===at)});ct.innerHTML='<b>'+(at+1)+'</b> / '+cs.length;if(!q)passeia(cs[at])}
    $('.ant').onclick=function(){vai(at-1)};$('.prox').onclick=function(){vai(at+1)};vai(0,1);
    var ia=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){ia.unobserve(e.target);setTimeout(passeia,350*(+e.target.dataset.n%4),e.target)}})},{threshold:.35});cs.forEach(function(c){ia.observe(c)});
  }

  // rosto em linhas: nome, x, y, corpo, raio da luz
  var areas=[['Full Face',0,.15,0,1.5],['Rejuvenescimento',0,-.45,0,.95],['Lábios',0,.7,0,.5],['Rino',0,.15,0,.5],['Masculino',.35,.8,0,.9],['Corporal',0,.3,1,1.1]];
  var tela=$('.mapa canvas');if(tela){
    var m=Relevo(tela,{fundo:'#eadccc',linha:'#3a231b',acento:'#c07a1c',claro:1,pos:function(w,h){return{cx:.5,cy:.52,escala:Math.min(.285,w/h*.38)}}});
    var sel=[],chips=$('.mapa .chips'),res=$('.mapa .res'),env=$('.mapa .btn'),bts=[],vazio='Toque no que chama a sua atenção. Pode ser mais de um.';
    var lista=function(){var n=sel.map(function(a){return a[0]});return n.length>1?n.slice(0,-1).join(', ')+' e '+n[n.length-1]:n[0]};
    var alterna=function(a){var i=sel.indexOf(a);i<0?sel.push(a):sel.splice(i,1);bts.forEach(function(b,k){b.setAttribute('aria-pressed',sel.indexOf(areas[k])>=0)});
      var u=sel[sel.length-1];u?m.foco(u[1],u[2],u[3],u[4]):m.solta();res.textContent=u?lista():vazio;res.classList.toggle('cheio',!!u);$('span',env).textContent=u?'Enviar para a Dra. Carol':'Agendar consulta'};
    res.textContent=vazio;
    areas.forEach(function(a){var b=D.createElement('button');b.type='button';b.className='chip';b.textContent=a[0];b.setAttribute('aria-pressed','false');b.onclick=function(){alterna(a)};bts.push(b);chips.append(b)});
    tela.onclick=function(e){var q=tela.getBoundingClientRect(),p=m.ponto(e.clientX-q.left,e.clientY-q.top),x=Math.abs(p[0]),y=p[1];if(x<.95)alterna(areas[y>.52&&y<.9&&x<.35?2:x<.2&&y>-.2&&y<=.52?3:y<-.2?1:0])};
    env.onclick=function(){sel.length?enviar(padrao+' Tenho interesse em: '+lista()+'.'):window.open(zap(padrao),'_blank','noopener')};
    addEventListener('pointermove',function(e){if(e.pointerType==='mouse')m.olha(e.clientX/innerWidth*2-1)});
  }

  // carteirinha da comunidade inclina com o mouse
  $$('.carteira').forEach(function(c){c.addEventListener('pointermove',function(e){if(calmo||e.pointerType!=='mouse')return;var q=c.getBoundingClientRect(),x=(e.clientX-q.left)/q.width-.5,y=(e.clientY-q.top)/q.height-.5;c.style.setProperty('--ry',x*16+'deg');c.style.setProperty('--rx',-y*14+'deg');c.style.setProperty('--b',50+x*90+'%')});c.addEventListener('pointerleave',function(){c.style.cssText=''})});

  // rolagem: frase que acende, trajetória que anda de lado, parallax
  var fr=$('.frase'),pals=fr?$$('.pal',fr):[],tj=$('.traj'),trilho=$('.trilho'),barra=$('.linha i'),px=$$('[data-px]'),cine=$('.cine video'),sobra=0;
  // a trajetória só fica presa na tela se títulos, fotos e textos couberem inteiros; senão vira grade
  function mede(){if(!tj)return;var fx=$('.fixo',tj),jn=trilho.parentNode;tj.classList.remove('pin');trilho.style.transform='';if(innerWidth<900||calmo)return;tj.classList.add('pin');var g=getComputedStyle(jn);sobra=Math.max(0,trilho.offsetWidth-(jn.clientWidth-parseFloat(g.paddingLeft)-parseFloat(g.paddingRight)));
    if(fx.scrollHeight>fx.clientHeight+1||jn.scrollHeight>jn.clientHeight+1)tj.classList.remove('pin')}
  function rola(){var h=innerHeight,q;
    if(fr){q=fr.getBoundingClientRect();var k=(h*.86-q.top)/(q.height+h*.3)*pals.length;pals.forEach(function(p,i){p.classList.toggle('ac',calmo||i<k)})}
    if(tj&&tj.classList.contains('pin')){q=tj.getBoundingClientRect();var v=Math.min(1,Math.max(0,-q.top/(q.height-h)));trilho.style.transform='translateX('+-v*sobra+'px)';barra.style.transform='scaleX('+v+')'}
    if(cine&&!calmo){q=cine.getBoundingClientRect();cine.style.setProperty('--e',(.8+.2*Math.min(1,Math.max(0,(h-q.top)/(h*.75)))).toFixed(4))}
    if(!calmo)px.forEach(function(e){var r=e.parentNode.getBoundingClientRect();if(r.bottom>-200&&r.top<h+200)e.style.translate='0 '+((r.top+r.height/2-h/2)*e.dataset.px).toFixed(1)+'px'})}
  if(trilho)trilho.parentNode.addEventListener('scroll',function(){if(innerWidth<900||calmo)barra.style.transform='scaleX('+this.scrollLeft/Math.max(1,this.scrollWidth-this.clientWidth)+')'},{passive:true});
  var tk=0;addEventListener('scroll',function(){if(!tk)tk=requestAnimationFrame(function(){tk=0;rola()})},{passive:true});addEventListener('resize',function(){mede();rola()});mede();rola();if(D.fonts)D.fonts.ready.then(function(){mede();rola()});

  // entradas, vídeos e barra fixa
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);e.target.classList.add('on')}})},{threshold:.12,rootMargin:'0px 0px -4% 0px'});
  $$('.ent,[data-pal]').forEach(function(e){io.observe(e)});
  var iv=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&!calmo){var p=v.play();if(p)p.catch(function(){})}else v.pause()})});
  $$('video').forEach(function(v){v.muted=true;if(calmo){v.autoplay=false;v.controls=!v.matches('.capa,.cena')}iv.observe(v)});
  // celular em economia de bateria bloqueia o autoplay: tenta de novo no primeiro toque
  if(!calmo)addEventListener('pointerdown',function(){$$('video').forEach(function(v){var r=v.getBoundingClientRect();if(v.paused&&r.bottom>0&&r.top<innerHeight){var p=v.play();if(p)p.catch(function(){})}})},{once:true});
  // justificado sem buracos: mede o maior espaço entre palavras e ajusta de leve letra e tamanho até fechar
  function vao(e){var fs=parseFloat(getComputedStyle(e).fontSize),w=D.createTreeWalker(e,4),r=D.createRange(),t,m=0;while(t=w.nextNode())for(var i=0;i<t.length;i++)if(t.data[i]===' '){r.setStart(t,i);r.setEnd(t,i+1);var q=r.getClientRects();for(var k=0;k<q.length;k++)m=Math.max(m,q[k].width/fs)}return m}
  function justifica(lista){lista.forEach(function(e){if(!e.offsetWidth)return;e.style.fontSize=e.style.letterSpacing=e.style.textAlign='';if(getComputedStyle(e).textAlign!=='justify')return;
    var base=parseFloat(getComputedStyle(e).fontSize),ml=9,mt=null;
    [1,.98,1.02,.96,1.04,.94].some(function(t){return[0,.008,-.008,.016,-.014,.024,-.02].some(function(l){e.style.fontSize=t===1?'':base*t+'px';e.style.letterSpacing=l?l+'em':'';var v=vao(e);if(v<ml-.01){ml=v;mt=[t,l]}return v<.4})});
    e.style.fontSize=mt[0]===1?'':base*mt[0]+'px';e.style.letterSpacing=mt[1]?mt[1]+'em':'';if(ml>.68){e.style.fontSize=e.style.letterSpacing='';e.style.textAlign=e.closest('.meio')?'center':'left'}})}
  var jus=$$('p,.lk small,.op small'),lg=innerWidth,todos=function(){justifica(jus);mede();rola()};
  if(D.fonts)D.fonts.ready.then(todos);else todos();
  addEventListener('resize',function(){if(innerWidth!==lg){lg=innerWidth;todos()}});
  $$('details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)justifica($$('p',d))})});
  // WhatsApp e voltar ao topo aparecem depois da abertura e ficam até o fim da página
  var fx=$('.fixa');
  new IntersectionObserver(function(es){fx.classList.toggle('on',!es[0].isIntersecting)}).observe($('[data-topo]'));
  $('.topo',fx).addEventListener('click',function(e){e.preventDefault();scrollTo({top:0,behavior:calmo?'auto':'smooth'})});
})();
