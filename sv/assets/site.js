(function(){
  var KEY='sv_saved', saved=[];
  try{saved=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
  function store(){try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}}
  function paint(){
    document.querySelectorAll('[data-save]').forEach(function(b){var on=saved.indexOf(b.dataset.save)>-1;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
    document.querySelectorAll('.js-saved').forEach(function(c){c.textContent=saved.length||''});
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-save]');if(!b)return;
    e.preventDefault();var id=b.dataset.save,i=saved.indexOf(id);
    if(i>-1)saved.splice(i,1);else saved.push(id);store();paint();
    if(document.body.dataset.view==='saved')filter();
  });
  paint();

  // gallery
  var main=document.querySelector('.main img');
  document.querySelectorAll('.thumbs button').forEach(function(t){
    t.addEventListener('click',function(){
      document.querySelectorAll('.thumbs button').forEach(function(x){x.classList.remove('on')});
      t.classList.add('on');main.style.opacity=0;
      setTimeout(function(){main.src=t.dataset.src;main.style.opacity=1},150);
    });
  });

  // shop filtering
  var grid=document.getElementById('all');
  var q=document.getElementById('q');
  var cat='all',sort='pop';
  function filter(){
    if(!grid)return;
    var term=(q&&q.value||'').trim().toLowerCase(),n=0;
    var cards=[].slice.call(grid.children);
    cards.forEach(function(c){
      var ok=(cat==='all'||c.dataset.cat===cat)&&(!term||c.dataset.text.indexOf(term)>-1);
      if(cat==='saved')ok=saved.indexOf(c.dataset.id)>-1&&(!term||c.dataset.text.indexOf(term)>-1);
      c.style.display=ok?'':'none';if(ok)n++;
    });
    cards.sort(function(a,b){
      if(sort==='low')return a.dataset.price-b.dataset.price;
      if(sort==='high')return b.dataset.price-a.dataset.price;
      return b.dataset.sold-a.dataset.sold;
    }).forEach(function(c){grid.appendChild(c)});
    var ct=document.getElementById('ct');if(ct)ct.textContent=n+(n===1?' product':' products');
    var em=document.getElementById('empty');if(em)em.style.display=n?'none':'block';
  }
  function setCat(c){
    cat=c;document.body.dataset.view=c;
    document.querySelectorAll('.chip[data-cat]').forEach(function(x){x.classList.toggle('on',x.dataset.cat===c)});
    filter();
  }
  document.querySelectorAll('.chip[data-cat]').forEach(function(x){x.addEventListener('click',function(){setCat(x.dataset.cat)})});
  var so=document.getElementById('sort');if(so)so.addEventListener('change',function(){sort=so.value;filter()});
  if(q){
    q.addEventListener('input',function(){
      if(!grid){return}
      filter();
    });
    q.form&&q.form.addEventListener('submit',function(e){
      if(grid){e.preventDefault();document.getElementById('shop').scrollIntoView({behavior:'smooth'})}
    });
  }
  function fromHash(){
    var h=location.hash.replace('#','');
    var m=h.match(/^(kitchen|drinkware|car|home|saved)$/);
    if(m&&grid){setCat(m[1]);document.getElementById('shop').scrollIntoView()}
  }
  window.addEventListener('hashchange',fromHash);
  if(grid){var p=new URLSearchParams(location.search).get('q');if(p&&q){q.value=p}filter();fromHash()}

  // reveal
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
  }else document.querySelectorAll('.rv').forEach(function(el){el.classList.add('in')});
})();
