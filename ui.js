export const $=s=>document.querySelector(s);
export function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
export function toast(message){const el=document.createElement('div');el.className='toast';el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),2300)}
export function modal(content){const root=$('#modalRoot');root.innerHTML=`<div class="modal-backdrop"><section class="modal">${content}</section></div>`;root.querySelector('.modal-backdrop').addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))root.innerHTML=''})}
export function closeModal(){$('#modalRoot').innerHTML=''}
export function pageTitle(kicker,title,sub=''){return `<div class="eyebrow">${kicker}</div><h1>${title}</h1>${sub?`<p class="muted">${sub}</p>`:''}`}
