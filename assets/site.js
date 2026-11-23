/* Ticks the section references as they scroll into view. Moved out of the pages so a
   Content-Security-Policy can allow scripts from this site only. */
(function(){
  var refs=document.querySelectorAll('.ref');
  if(!('IntersectionObserver' in window)){
    refs.forEach(function(r){r.classList.add('is-seen')});return;
  }
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('is-seen');io.unobserve(e.target)}
    });
  },{rootMargin:'0px 0px -20% 0px'});
  refs.forEach(function(r){io.observe(r)});
})();
