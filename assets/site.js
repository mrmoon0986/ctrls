/* First-party only. No cookies, no storage. */
(function(){
  var refs=document.querySelectorAll('.ref');
  if(refs.length){
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce||!('IntersectionObserver' in window)){
      refs.forEach(function(r){r.classList.add('is-seen')});
    }else{
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if(e.isIntersecting){e.target.classList.add('is-seen');io.unobserve(e.target)}
        });
      },{rootMargin:'0px 0px -20% 0px'});
      refs.forEach(function(r){io.observe(r)});
    }
  }

  document.querySelectorAll('.menu a').forEach(function(link){
    link.addEventListener('click', function(){
      var menu=link.closest('details');
      if(menu) menu.removeAttribute('open');
    });
  });
})();
