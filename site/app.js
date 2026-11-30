(function(){
  "use strict";
  // Endereços antigos com # (versão de uma página só) -> páginas novas
  var h=location.hash.replace("#","");
  var mapa={exportacao:"/exportacao/",importacao:"/importacao/",paises:"/paises/",estados:"/estados/",sobre:"/sobre/"};
  if(location.pathname==="/"&&h){
    var m;
    if(mapa[h]){location.replace(mapa[h]);return;}
    if((m=h.match(/^produto-(\d{4})$/))){location.replace("/produto/"+m[1]+"/");return;}
    if((m=h.match(/^pais-(.+)$/))){location.replace("/pais/"+m[1]+"/");return;}
    if((m=h.match(/^estado-(.+)$/))){location.replace("/estado/"+m[1]+"/");return;}
  }
  // Abas (maior valor / altas / quedas)
  document.querySelectorAll("[data-tabs]").forEach(function(g){
    var bs=g.querySelectorAll("button[data-t]");
    bs.forEach(function(b){b.addEventListener("click",function(){
      bs.forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
      g.querySelectorAll("[data-p]").forEach(function(p){p.hidden=p.getAttribute("data-p")!==b.getAttribute("data-t");});
    });});
  });
  // Busca de produtos
  var busca=document.getElementById("busca");
  if(busca){
    var idx=null, out=document.getElementById("busca-res");
    // data-indice/data-rotulo: a página /ncm/ usa o mesmo campo com o índice de NCMs ([código, descrição, código com pontos, endereço])
    var fonte=busca.getAttribute("data-indice")||"/assets/busca.json", rotulo=busca.getAttribute("data-rotulo")||"SH4";
    function norm(s){return String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();}
    function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
    function roda(){
      var q=norm(busca.value).trim();
      if(q.length<2){out.innerHTML="";return;}
      var qc=q.replace(/[.\s-]/g,"");
      var r=idx.filter(function(p){return norm(p[1]+" "+p[2]).indexOf(q)>=0||(qc.length>=2&&p[0].indexOf(qc)===0);}).slice(0,15);
      out.innerHTML=r.length?"<ul class=\"plain\">"+r.map(function(p){
        return rotulo==="NCM"?"<li><a href=\""+p[3]+"\">NCM "+esc(p[2])+"</a> <span class=\"small\">"+esc(p[1])+"</span></li>"
                             :"<li><a href=\""+p[3]+"\">"+esc(p[1])+"</a> <span class=\"small\">SH4 "+p[0]+"</span></li>";
      }).join("")+"</ul>":"<p class=\"small\">"+(rotulo==="NCM"?"Nenhuma NCM encontrada.":"Nenhum produto encontrado.")+"</p>";
    }
    busca.addEventListener("input",function(){
      if(idx){roda();return;}
      fetch(fonte).then(function(r){return r.json();}).then(function(j){idx=j;roda();}).catch(function(){out.innerHTML="<p class=\"small\">A busca não carregou. Tente recarregar a página.</p>";});
    });
  }
  // Copiar texto do resumo
  var cpp=document.getElementById("copy-post");
  if(cpp){cpp.addEventListener("click",function(){
    var t=document.getElementById("post").value,msg=document.getElementById("copy-post-msg");
    try{navigator.clipboard.writeText(t).then(function(){msg.textContent="Texto copiado.";},function(){msg.textContent="Selecione o texto e copie manualmente.";});}catch(e){msg.textContent="Selecione o texto e copie manualmente.";}
  });}
  // Copiar código de incorporação
  var cp=document.getElementById("copy-embed");
  if(cp){cp.addEventListener("click",function(){
    var code=document.getElementById("embed-code").textContent,msg=document.getElementById("copy-msg");
    try{navigator.clipboard.writeText(code).then(function(){msg.textContent="Código copiado.";},function(){msg.textContent="Selecione o código e copie manualmente.";});}catch(e){msg.textContent="Selecione o código e copie manualmente.";}
  });}
  // Copiar fonte ("Como citar")
  var cc=document.getElementById("copy-citar");
  if(cc){cc.addEventListener("click",function(){
    var t=document.getElementById("citar-txt").textContent,msg=document.getElementById("copy-citar-msg");
    try{navigator.clipboard.writeText(t).then(function(){msg.textContent="Fonte copiada.";},function(){msg.textContent="Selecione o texto e copie manualmente.";});}catch(e){msg.textContent="Selecione o texto e copie manualmente.";}
  });}
  // Imagem para redes sociais (página de município): desenha 1080x1350 no canvas
  var cm=document.getElementById("card-mun"),cmd=document.getElementById("card-mun-dados");
  if(cm&&cmd&&cm.getContext){
    var D;try{D=JSON.parse(cmd.textContent);}catch(e){D=null;}
    if(D){
      var W=1080,H=1350,M=72,ctx=cm.getContext("2d");
      var DISP='"IBM Plex Sans Condensed","Arial Narrow",Arial,sans-serif',CORPO='"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
      var NAVY="#0f1d2b",AZUL="#0b6bb5",CEU="#1F85D0",MUTED="#566879",UP="#17803a",DOWN="#b42318";
      function fnt(p,t,f){ctx.font=p+" "+t+"px "+f;}
      function linhas(txt,larg){var ps=String(txt).split(" "),out=[],l="";ps.forEach(function(w){var t=l?l+" "+w:w;if(ctx.measureText(t).width>larg&&l){out.push(l);l=w;}else l=t;});if(l)out.push(l);return out;}
      function desenha(){
        ctx.clearRect(0,0,W,H);
        ctx.fillStyle="#ffffff";ctx.fillRect(0,0,W,H);
        // faixa do topo
        fnt("700",88,DISP);var cid=linhas(D.cidade,W-2*M).slice(0,2);
        var topo=250+(cid.length-1)*92;
        ctx.fillStyle=NAVY;ctx.fillRect(0,0,W,topo);
        ctx.fillStyle=CEU;ctx.fillRect(0,topo,W,10);
        // marca
        ctx.fillStyle=CEU;[[0,22,14,30],[20,12,14,40],[40,18,14,34]].forEach(function(b){ctx.fillRect(M+b[0],60+b[1],b[2],b[3]);});
        fnt("700",36,DISP);ctx.fillStyle="#ffffff";ctx.textBaseline="alphabetic";ctx.fillText("Comex em Números",M+70,108);
        fnt("500",32,CORPO);ctx.fillStyle="#9fc9ea";ctx.textAlign="right";ctx.fillText("Exportações · "+D.mes,W-M,108);ctx.textAlign="left";
        fnt("700",88,DISP);ctx.fillStyle="#ffffff";cid.forEach(function(t,k){ctx.fillText(t,M,210+k*92);});
        // valor do mês
        var y=topo+150;
        var tv0=124;fnt("700",tv0,DISP);while(ctx.measureText(D.valor).width>W-2*M&&tv0>70){tv0-=4;fnt("700",tv0,DISP);}ctx.fillStyle=AZUL;ctx.fillText(D.valor,M,y);
        y+=56;fnt("400",32,CORPO);ctx.fillStyle=MUTED;ctx.fillText("exportados por empresas sediadas no município",M,y);
        y+=62;var x=M;
        if(D["var"]){fnt("700",36,CORPO);ctx.fillStyle=D.sobe?UP:DOWN;var tv=(D.sobe?"▲ ":"▼ ")+D["var"];ctx.fillText(tv,x,y);x+=ctx.measureText(tv).width+40;}
        if(D.doze){fnt("500",36,CORPO);ctx.fillStyle=NAVY;var td=(D["var"]?"·  ":"")+D.doze;if(x+ctx.measureText(td).width>W-M){x=M;y+=52;td=D.doze;}ctx.fillText(td,x,y);}
        // destaques
        y+=20;
        (D.destaques||[]).forEach(function(t){fnt("600",34,CORPO);var ls=linhas(t,W-2*M-40);y+=18;
          ctx.fillStyle=CEU;ctx.fillRect(M,y+8,10,ls.length*46-12);ctx.fillStyle=NAVY;
          ls.forEach(function(l){y+=46;ctx.fillText(l,M+34,y-6);});});
        // destinos e produtos
        var rod=H-160,y0=y+58,col=(W-2*M-48)/2;
        var nmax=Math.max(1,Math.min(4,Math.floor((rod-12-y0)/76)));
        function coluna(tit,itens,cx){var yy=y0;fnt("700",30,DISP);ctx.fillStyle=MUTED;ctx.fillText(tit.toUpperCase(),cx,yy);
          ctx.fillStyle="#d6dee5";ctx.fillRect(cx,yy+16,col,3);
          itens.slice(0,nmax).forEach(function(it){yy+=76;fnt("500",34,CORPO);ctx.fillStyle=NAVY;
            var n=it[0];while(ctx.measureText(n).width>col&&n.length>4)n=n.slice(0,-2)+"…";ctx.fillText(n,cx,yy-8);
            fnt("700",30,CORPO);ctx.fillStyle=AZUL;ctx.fillText(it[1],cx,yy+26);});}
        if((D.paises||[]).length)coluna("Principais destinos",D.paises,M);
        if((D.produtos||[]).length)coluna("Principais produtos",D.produtos,(D.paises||[]).length?M+col+48:M);
        // rodapé
        ctx.fillStyle="#eef2f4";ctx.fillRect(0,rod,W,H-rod);
        fnt("400",28,CORPO);ctx.fillStyle=MUTED;ctx.fillText("Fonte: Comex Stat (Secex/MDIC), via Comex em Números",M,rod+62);
        fnt("700",30,CORPO);ctx.fillStyle=AZUL;var u=D.url;while(ctx.measureText(u).width>W-2*M&&u.length>10)u=u.slice(0,-2);ctx.fillText(u,M,rod+110);
      }
      var pronto=(document.fonts&&document.fonts.load)?Promise.all([document.fonts.load('700 88px "IBM Plex Sans Condensed"'),document.fonts.load('500 34px "IBM Plex Sans"'),document.fonts.load('700 34px "IBM Plex Sans"')]).catch(function(){}):Promise.resolve();
      pronto.then(desenha,desenha);
      var msgc=document.getElementById("card-mun-msg"),bb=document.getElementById("card-mun-baixar"),be=document.getElementById("card-mun-enviar");
      function blob(cb){cm.toBlob(function(b){cb(b);},"image/png");}
      if(bb)bb.addEventListener("click",function(){blob(function(b){if(!b){msgc.textContent="Não consegui gerar a imagem.";return;}
        var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=D.arquivo||"comex.png";document.body.appendChild(a);a.click();
        setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);msgc.textContent="Imagem baixada.";});});
      try{if(be&&navigator.canShare&&window.File&&navigator.canShare({files:[new File([new Blob(["x"],{type:"image/png"})],"t.png",{type:"image/png"})]})){be.hidden=false;
        be.addEventListener("click",function(){blob(function(b){if(!b)return;var f=new File([b],D.arquivo||"comex.png",{type:"image/png"});
          navigator.share({files:[f],text:"Fonte: Comex Stat (Secex/MDIC), via Comex em Números. https://"+D.url}).catch(function(){});});});}}catch(e){}
    }
  }
})();
