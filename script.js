(function(){
  const $ = s => document.querySelector(s);
  const cfg = window.APP_CONFIG;
  const storageKey = 'ruleta_played';

  $('#year').textContent = new Date().getFullYear();

  if(localStorage.getItem(storageKey)==='1'){
    showResult({ win:true, prize:{ title:'Ya participaste 💕' } });
    return;
  }

  $('#lead-form').addEventListener('submit', async e=>{
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());
    $('#form-msg').textContent='Enviando...';
    try{
      const res = await fetch(cfg.WEB_APP_URL,{
        method:'POST',
        headers:{'Content-Type':'text/plain;charset=utf-8'},
        body:JSON.stringify({action:'register',data})
      });
      const json = await res.json();
      if(json.status==='already_played') return showResult({win:true,prize:{title:'Ya participaste 💕'}});
      $('#form-section').classList.add('hidden');
      $('#wheel-section').classList.remove('hidden');
      window.__playerEmail = data.email;
    }catch(err){
      $('#form-msg').textContent='Error: '+err.message;
    }
  });

  $('#spin-btn').addEventListener('click', async ()=>{
    const email = window.__playerEmail;
    if(!email){ $('#wheel-msg').textContent='Completá el formulario primero.'; return; }
    $('#spin-btn').disabled = true;
    $('#wheel-msg').textContent='Girando...';

    const res = await fetch(cfg.WEB_APP_URL,{
      method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({action:'spin',data:{email}})
    });
    const json = await res.json();

    const wheel = $('#wheel');
    const deg = 1440 + Math.random()*360;
    wheel.style.transform = `rotate(${deg}deg)`;

    setTimeout(()=>{
      showResult(json);
      localStorage.setItem(storageKey,'1');
    },4000);
  });

  $('#reset-btn').addEventListener('click',()=>location.reload());

  function showResult(json){
    $('#wheel-section').classList.add('hidden');
    $('#form-section').classList.add('hidden');
    $('#result-section').classList.remove('hidden');
    const r = $('#result');
    if(json.win){
      const p = json.prize||{};
      const conds = (p.conditions||[]).map(c=>`<li>${c}</li>`).join('');
      r.className='result ok';
      r.innerHTML = `
        <h3>${p.title||'¡Ganaste!'} 🥳</h3>
        <p>${p.message||'¡Felicitaciones!'}</p>
        <div style="text-align:left;margin-top:10px">
          <p><b>Condiciones:</b></p><ul>${conds}</ul>
        </div>
        <p>Tu código fue enviado por email 💌</p>`;
    } else {
      r.className='result err';
      r.innerHTML='<h3>¡Casi!</h3><p>No salió esta vez 💕</p>';
    }
  }
})();
