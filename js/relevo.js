/* Relevo: um rosto desenhado só com linhas de contorno.
   A espessura de cada linha acompanha a luz, como numa gravura. */
(function(){
  var COLS=190, ROWS=124, X=1.5, Y0=-1.62, Y1=1.9;
  function g(x,y,cx,cy,sx,sy){var a=(x-cx)/sx,b=(y-cy)/sy;return Math.exp(-(a*a+b*b))}
  function s(a,b,t){t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)}
  // devolve [altura, tom]: o tom escurece cabelo, sobrancelha, cílios e boca
  function rosto(x,y){
    var ax=Math.abs(x), w, tom=1;
    if(y<-.2) w=.86*Math.pow(Math.max(0,1-Math.pow((-.2-y)/1.2,2.4)),.46);
    else w=.86-.15*s(-.2,.62,y)-.4*Math.pow(s(.45,1.3,y),1.7);
    if(y>1.08) w*=Math.pow(Math.max(0,1-Math.pow((y-1.08)/.19,2)),.45);
    var z=0, topo=s(-1.42,-.75,y);
    if(w>.02&&ax<w){
      z=.74*Math.pow(1-Math.pow(ax/w,2.5),.5)*(1-.08*s(.4,1.2,y))*(.35+.65*topo);
      var f=s(0,.3,1-ax/w), d=0;
      var ys=-.40-.075*s(.12,.42,ax)+.09*s(.42,.66,ax);
      d+=.045*g(ax,y,.36,ys+.02,.28,.08);
      d-=.12*g(ax,y,.33,-.17,.2,.1);
      d+=.1*g(ax,y,.345,-.12,.16,.085);
      var cil=-.075+.06*(1-Math.pow((ax-.33)/.2,2))-.03*s(.4,.56,ax), noo=s(.13,.19,ax)*(1-s(.53,.6,ax));
      d-=.03*Math.exp(-Math.pow((y-cil)/.02,2))*noo;
      tom*=1-.95*Math.exp(-Math.pow((y-cil)/.026,2))*noo;
      var gro=.034*(1-.6*s(.4,.66,ax));
      tom*=1-.88*Math.exp(-Math.pow((y-ys)/gro,2))*s(.13,.2,ax)*(1-s(.58,.7,ax));
      var np=s(-.3,.3,y)*(1-s(.33,.43,y));
      d+=(.045+.19*np)*Math.exp(-Math.pow(ax/(.065+.035*np),2))*s(-.5,-.2,y)*(1-s(.35,.44,y));
      d+=.075*g(x,y,0,.3,.085,.08);
      d+=.07*g(ax,y,.115,.34,.045,.055);
      tom*=1-.8*g(ax,y,.065,.405,.04,.018);
      d+=.055*g(ax,y,.5,.14,.2,.17);
      d-=.035*g(ax,y,.52,.56,.14,.2);
      d-=.02*g(x,y,0,.51,.03,.06);
      d+=.05*g(x,y,0,.68,.32,.2);
      var can=Math.pow(ax/.3,2), meio=.70-.06*can+.012*Math.cos(ax*22)*(1-s(.1,.2,ax));
      var arco=.58-.025*g(ax,0,.07,0,.05,1)+.075*can, base=.85-.15*can;
      if(ax<.3){
        var ls=s(arco-.012,arco+.02,y)*(1-s(meio-.02,meio,y)), li=s(meio,meio+.02,y)*(1-s(base-.03,base+.015,y));
        d+=.055*ls+.085*li*Math.sin(Math.PI*Math.min(1,Math.max(0,(y-meio)/(base-meio+.001))));
        tom*=1-.12*ls;
      }
      tom*=1-.92*Math.exp(-Math.pow((y-meio)/.013,2))*(1-s(.26,.33,ax));
      d-=.035*g(x,y,0,.9,.18,.04);
      d+=.06*g(x,y,0,1.05,.2,.12);
      z+=d*f;
    }
    // pescoço e ombros
    var pw=.37+.95*Math.pow(s(1.35,1.95,y),1.6), p=0;
    if(y>.7&&ax<pw){p=(.3+.03*g(ax,y,.12,1.6,.08,.35))*Math.pow(1-Math.pow(ax/pw,2.4),.5)*s(.7,.95,y);
      if(p>z){z=p;tom=.35+.65*s(1.2,1.5,y)}}
    // cabelo repartido ao meio, caindo atrás do rosto
    var linha=-1.02+.62*Math.pow(ax/.8,2.2), hw=y<-.3?1.0*Math.pow(Math.max(0,1-Math.pow((-.3-y)/1.26,2.3)),.47):1.0+.06*Math.sin((y+.3)*2.4);
    var fim=1-s(1.25,1.62,y+.12*Math.sin(ax*9));
    if(ax<hw&&fim>0){
      var hz=(.62*Math.pow(1-Math.pow(ax/hw,2.6),.5)*(.3+.7*s(-1.56,-.8,y)))*(y>.0?.62:.62+.38*(1-s(-.5,0,y)))*fim;
      var frente=1-s(linha-.05,linha+.03,y);
      if(ax>w-.02||w<.05) frente=1;
      if(frente>0&&!(p>0&&z===p)){
        var fio=.5+.5*Math.sin((ax*1.15-.35*Math.pow(Math.max(0,y+1.1),.8)*(1-ax*.5))*62);
        z=Math.max(z*(1-frente),0)+frente*Math.max(hz+.09*(y<-.2?1:.2),0);
        tom=tom*(1-frente)+frente*(.12+.42*fio);
      }
    }
    return [z,tom];
  }
  function corpo(x,y){ // curva abstrata de contorno corporal
    var c=.34*Math.sin(y*1.75+.5), l=.62+.2*Math.cos(y*2.1+2.4), a=Math.abs(x-c*.35)/l;
    return [a<1?.72*Math.pow(1-Math.pow(a,2.2),.6):0,1];
  }
  function malha(fn){
    var m=new Float32Array(ROWS*COLS),t=new Float32Array(ROWS*COLS),v;
    for(var j=0;j<ROWS;j++)for(var i=0;i<COLS;i++)
      {v=fn(-X+2*X*i/(COLS-1),Y0+(Y1-Y0)*j/(ROWS-1));m[j*COLS+i]=v[0];t[j*COLS+i]=v[1]}
    return{z:m,t:t};
  }
  var MF,MC;
  window.Relevo=function(cv,o){
    MF=MF||malha(rosto); MC=MC||malha(corpo);
    o=Object.assign({fundo:'#23101d',linha:'#f1d3cc',acento:'#ff6f52',cx:.5,cy:.5,escala:.27,passo:1},o||{});
    var c=cv.getContext('2d'),W,H,D,Z=new Float32Array(ROWS*COLS);
    var st={sobe:0,corpo:0,yaw:0,luz:-.6,fx:0,fy:0,fa:0,fr:.62}, al={sobe:1,corpo:0,yaw:0,luz:-.6,fx:0,fy:0,fa:0,fr:.62};
    var vis=true,raf=0,parado=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now();
    function mede(){var r=cv.getBoundingClientRect();D=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;desenha()}
    function desenha(){
      if(!W)return;
      var op=typeof o.pos==='function'?o.pos(W,H):o, S=op.escala*H, ox=op.cx*W, oy=op.cy*H;
      c.setTransform(D,0,0,D,0,0);c.fillStyle=o.fundo;c.fillRect(0,0,W,H);
      var i,j,k,dx=2*X/(COLS-1),dy=(Y1-Y0)/(ROWS-1);
      for(k=0;k<Z.length;k++)Z[k]=(MF.z[k]*(1-st.corpo)+MC.z[k]*st.corpo)*st.sobe;
      var sy=Math.sin(st.yaw),lx=st.luz,ly=-.55,lz=.62,ll=Math.hypot(lx,ly,lz);lx/=ll;ly/=ll;lz/=ll;
      var tint=o.linha;
      if(st.fa>.01){
        var gx=ox+st.fx*S,gy=oy+st.fy*S-.18*S,gr=c.createRadialGradient(gx,gy,0,gx,gy,.01+st.fr*S);
        gr.addColorStop(0,mix(o.linha,o.acento,st.fa));gr.addColorStop(.45,mix(o.linha,o.acento,st.fa*.9));gr.addColorStop(1,o.linha);tint=gr;
      }
      var px=new Float32Array(COLS),py=new Float32Array(COLS),th=new Float32Array(COLS);
      for(j=0;j<ROWS;j+=o.passo){
        var y=Y0+dy*j, base=oy+y*S;
        for(i=0;i<COLS;i++){
          k=j*COLS+i;var z=Z[k],x=-X+dx*i;
          px[i]=ox+(x+z*sy)*S; py[i]=base-z*.3*S;
          var zx=(Z[k+(i<COLS-1?1:0)]-Z[k-(i?1:0)])/(2*dx), zy=((j<ROWS-1?Z[k+COLS]:z)-(j?Z[k-COLS]:z))/(2*dy);
          var n=Math.hypot(zx,zy,1), l=(-zx*lx-zy*ly+lz)/n;
          var forma=Math.min(1,z*4);
          var tm=MF.t[k]*(1-st.corpo)+st.corpo, br=Math.pow(Math.max(0,l),1.5)*tm;
          th[i]=.28+forma*(o.claro?Math.max(0,.92-br*1.05):br)*dy*o.passo*S*.74;
        }
        c.fillStyle=o.fundo;c.beginPath();c.moveTo(px[0],py[0]);
        for(i=1;i<COLS;i++)c.lineTo(px[i],py[i]);
        c.lineTo(px[COLS-1],base+dy*S);c.lineTo(px[0],base+dy*S);c.fill();
        c.fillStyle=tint;c.beginPath();c.moveTo(0,base-.14);c.lineTo(px[0],base-.14);
        for(i=0;i<COLS;i++)c.lineTo(px[i],py[i]-th[i]/2);
        c.lineTo(W,base-.14);c.lineTo(W,base+.14);
        for(i=COLS-1;i>=0;i--)c.lineTo(px[i],py[i]+th[i]/2);
        c.lineTo(0,base+.14);c.fill();
      }
    }
    function mix(a,b,t){function h(s){return[1,3,5].map(function(i){return parseInt(s.substr(i,2),16)})}a=h(a);b=h(b);
      return'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join(',')+')'}
    function quadro(t){
      raf=0;if(!vis)return;
      if(!al.manual){var q=(t-t0)/1000;al.yaw=.2*Math.sin(q*.45);al.luz=-.7+.35*Math.sin(q*.3)}
      var m=0;for(var k in st){var v=k==='sobe'?.032:.07,d=al[k]-st[k];st[k]+=d*v;m+=Math.abs(d)}
      desenha();raf=requestAnimationFrame(quadro);
    }
    function liga(){if(!raf&&vis&&!parado)raf=requestAnimationFrame(quadro)}
    new ResizeObserver(mede).observe(cv);
    new IntersectionObserver(function(e){vis=e[0].isIntersecting;liga()}).observe(cv);
    if(parado){Object.assign(st,al)}
    mede();liga();
    var api={
      foco:function(x,y,corpoOn,raio){al.fr=raio||.62;al.fx=x;al.fy=y;al.fa=1;al.corpo=corpoOn?1:0;if(st.fa<.05){st.fx=x;st.fy=y}if(parado){Object.assign(st,al);desenha()}},
      solta:function(){al.fa=0;al.corpo=0;if(parado){Object.assign(st,al);desenha()}},
      olha:function(v){al.manual=1;al.yaw=v*.42;al.luz=-v*.9;clearTimeout(api.t);api.t=setTimeout(function(){al.manual=0;t0=performance.now()},2500)},
      fixa:function(s2){vis=false;Object.assign(st,s2);desenha()},
      ponto:function(mx,my){var op=typeof o.pos==='function'?o.pos(W,H):o,S=op.escala*H;return[(mx-op.cx*W)/S,(my-op.cy*H)/S+.18]}
    };
    return api;
  };
})();
