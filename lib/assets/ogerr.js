(function(){
  var TOKENS=['1','og','v2','v3','v4'];
  window.ogErr=function(img){
    var n=+(img.dataset.tryn||0);
    if(n<TOKENS.length-1){ n++; img.dataset.tryn=n;
      setTimeout(function(){ img.src='https://opengraph.githubassets.com/'+TOKENS[n]+'/'+img.dataset.owner+'/'+img.dataset.repo+'?cb='+Date.now(); }, 500*n);
    } else { img.style.display='none'; if(img.nextElementSibling) img.nextElementSibling.style.display='flex'; }
  };
})();