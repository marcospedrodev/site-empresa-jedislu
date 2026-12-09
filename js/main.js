/* JEDISLU – main.js (sem dependências) */
(function(){
  'use strict';
  var C = window.JEDISLU || {};
  var $  = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var esc = function(t){var d=document.createElement('div');d.textContent=t==null?'':t;return d.innerHTML};

  /* Links dinâmicos a partir de config.js */
  function waLink(text){return 'https://wa.me/'+C.whatsapp+(text?'?text='+encodeURIComponent(text):'')}
  $$('[data-wa]').forEach(function(a){
    var t=a.getAttribute('data-wa')||'Olá! Gostaria de solicitar um orçamento à JEDISLU.';
    a.href=waLink(t); a.target='_blank'; a.rel='noopener';
  });
  $$('[data-tel]').forEach(function(a){var i=+a.getAttribute('data-tel')||0;if(C.telefones&&C.telefones[i]){a.href='tel:+244'+C.telefones[i];}});
  $$('[data-ig]').forEach(function(a){if(C.instagram)a.href=C.instagram});
  $$('[data-fb]').forEach(function(a){if(C.facebook)a.href=C.facebook});
  $$('[data-email]').forEach(function(a){
    if(C.email){a.href='mailto:'+C.email;var s=$('span',a);if(s)s.textContent=C.email}else{a.style.display='none'}
  });

  /* Menu mobile */
  var burger=$('.burger'), nav=$('.nav');
  if(burger&&nav){
    burger.addEventListener('click',function(){
      var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o);
    });
    $$('a',nav).forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');burger.setAttribute('aria-expanded','false')})});
  }

  /* Header com sombra ao rolar */
  var hd=$('.site-header');
  var onScroll=function(){if(hd)hd.classList.toggle('scrolled',window.scrollY>20)};
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* Animações de entrada */
  var rv=$$('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    rv.forEach(function(el){io.observe(el)});
  }else{rv.forEach(function(el){el.classList.add('in')})}

  /* Portfólio */
  var gal=$('[data-portfolio]');

  if(gal&&window.PORTFOLIO){
    var limit=+gal.getAttribute('data-limit')||0;
    var allItems=window.PORTFOLIO.slice();
    var activeCat='Todos';
    var fbox=$('[data-filters]');

    var render=function(){
      var items=allItems.slice(0,limit||undefined);

      gal.innerHTML=items.filter(function(p){
        return activeCat==='Todos'||p.cat===activeCat;
      }).map(function(p){
        var has=!!p.img;
        var media=has
          ? '<img src="'+esc(p.img)+'" alt="'+esc(p.titulo+' – '+p.cat)+'" loading="lazy">'
          : '<div class="bg" style="background-image:url(assets/img/'+esc(p.textura||'marmore-preto')+'.svg)"></div>';

        return '<article class="work reveal in'+(has?' has-img':'')+'" data-full="'+(has?esc(p.img):'')+'">'+media+
          (has?'':'<span class="soon">Foto real em breve</span>')+
          '<div class="info"><span class="tag">'+esc(p.cat)+'</span><h3>'+esc(p.titulo)+'</h3><small>'+esc(p.material)+(p.local?' · '+esc(p.local):'')+'</small></div></article>';
      }).join('')||'<p class="empty">Sem projectos nesta categoria.</p>';
    };

    var updateFilters=function(){
      if(!fbox)return;

      var cats=['Todos'];
      allItems.forEach(function(p){
        if(p.cat&&cats.indexOf(p.cat)<0)cats.push(p.cat);
      });

      fbox.innerHTML=cats.map(function(c){
        return '<button type="button" class="chip'+(c===activeCat?' active':'')+'">'+esc(c)+'</button>';
      }).join('');
    };

    if(fbox){
      fbox.addEventListener('click',function(e){
        var b=e.target.closest('.chip');
        if(!b)return;
        activeCat=b.textContent;
        updateFilters();
        render();
      });
    }

    updateFilters();
    render();

    /* Carregar portfólio actualizado da API */
    if(C.api&&window.fetch){
      fetch(C.api.replace(/\/+$/,'')+'/api/portfolio')
        .then(function(response){
          if(!response.ok)throw new Error('Erro HTTP '+response.status);
          return response.json();
        })
        .then(function(data){
          if(!Array.isArray(data))throw new Error('Resposta inválida da API');

          allItems=data;
          updateFilters();
          render();

          console.log('[JEDISLU] Portfólio carregado da API:',allItems.length);
        })
        .catch(function(error){
          console.warn('[JEDISLU] Não foi possível carregar o portfólio da API. A utilizar dados locais.',error);
        });
    }

    /* Lightbox */
    var lb=document.createElement('div');
    lb.className='lb';
    lb.innerHTML='<button aria-label="Fechar">&times;</button><img alt="">';
    document.body.appendChild(lb);

    gal.addEventListener('click',function(e){
      var w=e.target.closest('.work.has-img');
      if(!w)return;
      $('img',lb).src=w.getAttribute('data-full');
      lb.classList.add('open');
    });

    lb.addEventListener('click',function(){
      lb.classList.remove('open');
    });

    document.addEventListener('keydown',function(e){
      if(e.key==='Escape')lb.classList.remove('open');
    });
  }
  /* Materiais */
  var mg=$('[data-materials]');
  if(mg&&window.MATERIAIS){
    var mf=$('[data-mat-filters]');
    var mtypes=['Todos'];window.MATERIAIS.forEach(function(m){if(mtypes.indexOf(m.tipo)<0)mtypes.push(m.tipo)});
    var rm=function(t){
      mg.innerHTML=window.MATERIAIS.filter(function(m){return t==='Todos'||m.tipo===t}).map(function(m){
        var bg=m.img?m.img:'assets/img/'+(m.textura||'granito')+'.svg';
        return '<article class="mat reveal in"><div class="sw" style="background-image:url('+esc(bg)+')"></div><div class="body"><span class="tag">'+esc(m.tipo)+'</span><h3>'+esc(m.nome)+'</h3><p>'+esc(m.desc)+'</p><span class="use">Aplicações: '+esc(m.uso)+'</span></div></article>';
      }).join('');
    };
    if(mf){
      mf.innerHTML=mtypes.map(function(c,i){return '<button type="button" class="chip'+(i?'':' active')+'">'+esc(c)+'</button>'}).join('');
      mf.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;$$('.chip',mf).forEach(function(x){x.classList.remove('active')});b.classList.add('active');rm(b.textContent)});
    }
    rm('Todos');
  }

  /* Formulário de orçamento -> WhatsApp */
  var form=$('#orcamento-form');
  if(form){
    var msg=$('.msg',form);
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var f=form.elements, ok=true;
      ['nome','telefone','servico','descricao'].forEach(function(n){
        var el=f[n],bad=!el.value.trim();el.classList.toggle('err',bad);if(bad)ok=false;
      });
      var tel=f.telefone.value.replace(/\D/g,'');
      if(f.telefone.value.trim()&&tel.length<9){f.telefone.classList.add('err');ok=false}
      if(!ok){msg.textContent='Por favor, preencha os campos obrigatórios (*) correctamente.';msg.className='msg show';return}
      var t='*Pedido de orçamento – JEDISLU*\n'+
        'Nome: '+f.nome.value.trim()+'\n'+
        'Telefone: '+f.telefone.value.trim()+'\n'+
        (f.email.value.trim()?'E-mail: '+f.email.value.trim()+'\n':'')+
        'Serviço: '+f.servico.value+'\n'+
        (f.localizacao.value.trim()?'Localização da obra: '+f.localizacao.value.trim()+'\n':'')+
        'Descrição: '+f.descricao.value.trim();
      msg.textContent='A abrir o WhatsApp com o seu pedido… Pode anexar fotografias na conversa.';msg.className='msg show';
      window.open(waLink(t),'_blank','noopener');
    });
    $$('input,select,textarea',form).forEach(function(el){el.addEventListener('input',function(){el.classList.remove('err')})});
    var q=new URLSearchParams(location.search).get('servico');
    if(q&&form.elements.servico){Array.prototype.forEach.call(form.elements.servico.options,function(o){if(o.value===q)o.selected=true})}
  }

  /* Ano no rodapé */
  $$('[data-year]').forEach(function(s){s.textContent=new Date().getFullYear()});
})();
