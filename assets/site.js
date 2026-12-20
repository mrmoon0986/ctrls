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

  var endpoint=String(window.CTRLS_CONTACT_ENDPOINT||'').replace(/^\s+|\s+$/g,'');
  var forms=document.querySelectorAll('form.enquiry');
  if(!forms.length) return;

  function emailOk(value){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function setError(field, message){
    var input=field.querySelector('input, select, textarea');
    var err=field.querySelector('.field-error');
    if(!input||!err) return;
    if(message){
      input.setAttribute('aria-invalid','true');
      err.hidden=false;
      err.textContent=message;
    }else{
      input.removeAttribute('aria-invalid');
      err.hidden=true;
      err.textContent='';
    }
  }

  function mailtoFrom(form){
    var name=form.elements.name.value.trim();
    var email=form.elements.email.value.trim();
    var company=form.elements.company.value.trim();
    var need=form.elements.need.value.trim();
    var message=form.elements.message.value.trim();
    var subject='Enquiry via ctrls.report'+(need?': '+need:'');
    var body=[
      'Name: '+name,
      'Work email: '+email,
      'Company: '+(company||'(not given)'),
      'What I need: '+need,
      '',
      message
    ].join('\n');
    return 'mailto:hello@ctrls.report?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  }

  forms.forEach(function(form){
    var started=form.querySelector('[name="started"]');
    if(started) started.value=String(Date.now());

    var submit=form.querySelector('[type="submit"]');
    var status=form.querySelector('.form-status');
    var note=form.querySelector('.enquiry__note');

    if(!endpoint){
      if(submit) submit.textContent='Email this enquiry';
      if(note){
        note.hidden=false;
        note.textContent='The online receiver is not connected yet. Sending opens your email app, addressed to hello@ctrls.report. You can also use the email link.';
      }
    }else if(note){
      note.hidden=false;
      note.textContent='The form sends the enquiry to the ctrls.report mailbox through Google. You can also email hello@ctrls.report directly.';
    }

    form.addEventListener('submit', function(event){
      event.preventDefault();
      if(status){
        status.textContent='';
        status.className='form-status';
      }

      var fields={
        name: form.querySelector('[data-field="name"]'),
        email: form.querySelector('[data-field="email"]'),
        company: form.querySelector('[data-field="company"]'),
        need: form.querySelector('[data-field="need"]'),
        message: form.querySelector('[data-field="message"]')
      };
      var firstInvalid=null;
      function fail(key, message){
        setError(fields[key], message);
        if(!firstInvalid) firstInvalid=fields[key].querySelector('input, select, textarea');
      }

      var name=form.elements.name.value.trim();
      var email=form.elements.email.value.trim();
      var need=form.elements.need.value.trim();
      var message=form.elements.message.value.trim();

      setError(fields.name, '');
      setError(fields.email, '');
      setError(fields.company, '');
      setError(fields.need, '');
      setError(fields.message, '');

      if(!name) fail('name', 'Enter your name.');
      if(!email) fail('email', 'Enter your work email.');
      else if(!emailOk(email)) fail('email', 'Enter a valid work email.');
      if(!need) fail('need', 'Choose what you need.');
      if(!message) fail('message', 'Write a short message.');

      if(firstInvalid){
        if(status){
          status.className='form-status is-error';
          status.textContent='Check the highlighted fields and try again.';
        }
        firstInvalid.focus();
        return;
      }

      if(form.elements.website && form.elements.website.value){
        if(status){
          status.className='form-status is-ok';
          status.textContent='Thanks. If this is a genuine enquiry, email hello@ctrls.report.';
        }
        return;
      }

      if(!endpoint){
        window.location.href=mailtoFrom(form);
        if(status){
          status.className='form-status is-ok';
          status.textContent='Your email app should open with the enquiry. If it does not, use the email link.';
        }
        return;
      }

      if(submit) submit.disabled=true;
      if(status){
        status.className='form-status';
        status.textContent='Sending…';
      }

      var payload={
        name: name,
        email: email,
        company: form.elements.company.value.trim(),
        need: need,
        message: message,
        website: form.elements.website ? form.elements.website.value : '',
        started: started ? started.value : ''
      };

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      }).then(function(res){
        return res.json().then(function(data){
          return { ok: res.ok && data && data.ok, data: data };
        });
      }).then(function(result){
        if(result.ok){
          form.reset();
          if(started) started.value=String(Date.now());
          if(status){
            status.className='form-status is-ok';
            status.textContent='Sent. I will reply to the work email you gave.';
          }
        }else{
          throw new Error((result.data && result.data.error) || 'Send failed');
        }
      }).catch(function(){
        if(status){
          status.className='form-status is-error';
          status.textContent='The form could not send. Email hello@ctrls.report instead.';
        }
      }).then(function(){
        if(submit) submit.disabled=false;
      });
    });
  });
})();
