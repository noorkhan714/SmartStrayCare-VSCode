/* Demo data layer (browser storage). Replace these with Flask API calls. */
const KEY='ssc_db_v2';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>new Date().toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'});
const today=()=>new Date().toLocaleDateString('en-CA');
const img=p=>!p?'images/logo.svg':p.startsWith('data:')?p:`images/${p}.jpg`;

function seed(){
 const U=(id,name,email,role)=>({id,name,email,phone:'0300-0000000',pass:'Demo@123',role,status:'Active'});
 const A=(id,name,type,color,age,pic,area,shelter,status)=>({id,name,type,color,age,pic,area,shelter,status,date:today()});
 return {seq:100,
 users:[U(1,'Admin','admin@demo.pk','admin'),U(2,'Ali Raza','user@demo.pk','user'),U(3,'Rescue Team A','rescue@demo.pk','rescue'),U(4,'Dr. Sana','vet@demo.pk','vet')],
 shelters:[{id:1,name:'Demo Shelter, Model Town',location:'Model Town, Lahore',capacity:40}],
 animals:[A('SSC-A01','Bruno','Dog','Tricolour','2 years','bruno','Model Town',1,'Available'),A('SSC-A02','Mano','Cat','Orange and white','1 year','mano','Johar Town',1,'Available'),A('SSC-A03','Sheru','Dog','Golden','3 years','sheru','Gulberg',1,'Available'),A('SSC-A04','Billu','Cat','Tabby','8 months','billu','Iqbal Town',1,'Available'),A('SSC-A05','Tommy','Dog','White','4 years','tommy','Muslim Town',1,'Under treatment'),A('SSC-A06','Simba','Cat','Black and white','2 years','simba','Garden Town',1,'Under treatment')],
 medical:[['SSC-A01','Healthy after treatment for a leg wound','Wound dressing','Antibiotic course','Anti-rabies'],['SSC-A02','Mild flu, recovered','Rest and fluids','As prescribed','FVRCP'],['SSC-A03','Healthy','Deworming','Dewormer','Anti-rabies'],['SSC-A04','Underweight, recovered','Nutrition plan','Vitamins','FVRCP']].map(m=>({animal:m[0],diagnosis:m[1],treatment:m[2],medicine:m[3],vaccine:m[4],vet:'Dr. Sana',date:today()})),
 reports:[{id:'R-100',user:2,type:'Dog',condition:'Injured',description:'Limping near the park gate.',contact:'0300-0000000',area:'Model Town',address:'Block C',landmark:'Central Park gate',pics:['stray'],status:'Pending',team:null,history:[{status:'Pending',at:now(),note:'Report submitted'}]}],
 adoptions:[],donations:[],notes:[],
 settings:{account:'XXXX-XXXXXXX (demo)',title:'Smart Stray Care',whatsapp:'03XX-XXXXXXX (demo)'}};
}
let db; try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}
db=db||seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){toast('Browser storage is full. Use smaller pictures.');return false}};
const session=()=>{try{return JSON.parse(localStorage.getItem('ssc_s'))}catch(e){return null}};
const logout=()=>{localStorage.removeItem('ssc_s');location.href='index.html'};
let me=null;{const s=session();if(s){if(Date.now()-s.at>30*60e3)localStorage.removeItem('ssc_s');else{me=db.users.find(u=>u.id===s.id&&u.status==='Active')||null;if(me)localStorage.setItem('ssc_s',JSON.stringify({id:me.id,at:Date.now()}))}}}
const home=r=>({admin:'admin.html',rescue:'rescue.html',vet:'vet.html',user:'dashboard.html'}[r]);
function guard(...roles){if(!me){location.replace('login.html?next='+location.pathname.split('/').pop());throw'login'}if(roles.length&&!roles.includes(me.role)){location.replace(home(me.role));throw'role'}}
function toast(t){const d=document.createElement('div');d.className='alert alert-dark shadow position-fixed top-0 start-50 translate-middle-x mt-3';d.style.zIndex=2000;d.setAttribute('role','alert');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),3500)}
const notify=(user,text)=>db.notes.unshift({user,text,at:now()});
const COLORS={Pending:'warning',Verified:'info',Assigned:'primary','On the way':'primary',Rescued:'success','Shifted to shelter':'success','Shifted to veterinarian':'success',Closed:'secondary','Animal not found':'dark',Rejected:'danger',Cancelled:'secondary',Available:'success',Adopted:'secondary','Under treatment':'warning',Approved:'success',Confirmed:'success',Active:'success',Blocked:'danger','Awaiting approval':'warning'};
const badge=s=>`<span class="badge rounded-pill text-bg-${COLORS[s]||'secondary'}">${esc(s)}</span>`;
function setStatus(r,status,note){r.status=status;r.history.push({status,at:now(),note:note||''});notify(r.user,`Report ${r.id}: ${status}`)}
const userName=id=>db.users.find(u=>u.id===id)?.name||'—';
const timeline=r=>`<ul class="timeline">${r.history.map(h=>`<li>${badge(h.status)} <small class="text-muted">${esc(h.at)}</small><div>${esc(h.note)}</div></li>`).join('')}</ul>`;
const reportInfo=r=>`<div class="d-flex gap-2 flex-wrap mb-2">${r.pics.map(p=>`<img src="${img(p)}" alt="Reported animal" class="rounded-3" width="130" height="100" style="object-fit:cover">`).join('')}</div><p class="mb-1"><b>${esc(r.type)}, ${esc(r.condition)}</b> — ${esc(r.description)}</p><p class="mb-2 small"><i class="bi bi-geo-alt"></i> ${esc(r.address)}, ${esc(r.area)} (${esc(r.landmark)}) · <i class="bi bi-telephone"></i> ${esc(r.contact)}</p>`;
function table(heads,rows,empty='Nothing here yet.'){return rows.length?`<div class="table-responsive"><table class="table align-middle"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<p class="text-muted m-0">${empty}</p>`}
function modal(title,body){let m=$('#modal');if(!m){document.body.insertAdjacentHTML('beforeend','<div class="modal fade" id="modal" tabindex="-1"><div class="modal-dialog modal-dialog-centered modal-dialog-scrollable"><div class="modal-content"><div class="modal-header"><h4 class="modal-title"></h4><button class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body"></div></div></div></div>');m=$('#modal')}m.querySelector('.modal-title').textContent=title;m.querySelector('.modal-body').innerHTML=body;bootstrap.Modal.getOrCreateInstance(m).show()}
const closeModal=()=>bootstrap.Modal.getInstance($('#modal'))?.hide();
const formData=f=>Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,typeof v==='string'?v.trim():v]));

const NAV={guest:['index:Home','about:About','adopt:Adopt','lost-pet:Lost Pets','donate:Donate'],user:['index:Home','about:About','dashboard:Dashboard','report:Report','track:My Reports','adopt:Adopt','lost-pet:Lost Pets','donate:Donate'],admin:['admin:Admin Panel','adopt:Adopt','lost-pet:Lost Pets','donate:Donate'],rescue:['rescue:My Cases','adopt:Adopt','lost-pet:Lost Pets'],vet:['vet:Medical Records','adopt:Adopt','lost-pet:Lost Pets']};
function layout(){
 const page=location.pathname.split('/').pop().replace('.html','')||'index';
 const links=NAV[me?.role||'guest'].map(x=>{const[p,t]=x.split(':');return`<li class="nav-item"><a class="nav-link ${p===page?'active':''}" href="${p}.html">${t}</a></li>`}).join('');
 document.body.insertAdjacentHTML('afterbegin',`<nav class="navbar navbar-expand-xl sticky-top"><div class="container"><a class="navbar-brand brand d-flex align-items-center gap-2" href="index.html"><img src="images/logo.svg" width="36" alt="">Smart Stray Care</a><button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nv" aria-label="Menu"><span class="navbar-toggler-icon"></span></button><div class="collapse navbar-collapse" id="nv"><ul class="navbar-nav mx-auto gap-1">${links}</ul>${me?`<a class="btn btn-line btn-sm me-2" href="profile.html"><i class="bi bi-person-circle"></i> ${esc(me.name)}</a><button class="btn btn-ac btn-sm" onclick="logout()">Logout</button>`:'<a class="btn btn-line btn-sm me-2" href="login.html">Login</a><a class="btn btn-ac btn-sm" href="login.html#register">Sign up</a>'}</div></div></nav>`);
 document.body.insertAdjacentHTML('beforeend',`<footer><div class="container"><div class="row g-4"><div class="col-md-5"><h4>Smart Stray Care</h4><p>Report, rescue, heal and rehome stray animals through one platform.</p></div><div class="col-6 col-md-3"><b>Explore</b><a href="adopt.html">Adoption</a><a href="lost-pet.html">Lost Pet Finder</a><a href="donate.html">Donate</a></div><div class="col-6 col-md-4"><b>Contact admin</b><span class="d-block">WhatsApp: ${esc(db.settings.whatsapp)}</span><span class="d-block">Lahore, Pakistan</span></div></div><hr><small>Final Year Project ITEC4145 · The chatbot and website do not replace a veterinarian. · <a href="#" class="d-inline" onclick="localStorage.removeItem('${KEY}');logout();return false">Reset demo data</a></small></div></footer>`);
 if(me)chatbot();
}
function chatbot(){
 document.body.insertAdjacentHTML('beforeend',`<div id="chat" class="box"><div class="p-3 text-white" style="background:var(--ac)"><b>Care Assistant</b> <small>(demo replies)</small><div class="small">Does not replace a veterinarian.</div></div><div id="log" aria-live="polite"><div class="msg">Hello. Ask me how to fill a report or how to help an animal until rescue arrives.</div></div><form id="cf" class="d-flex gap-2 p-2 border-top"><input class="form-control" aria-label="Message" placeholder="Type your question" required><button class="btn btn-ac" aria-label="Send"><i class="bi bi-send"></i></button></form></div><button id="chatBtn" class="btn btn-ac shadow" aria-label="Open chatbot"><i class="bi bi-chat-dots"></i></button>`);
 $('#chatBtn').onclick=()=>$('#chat').style.display=$('#chat').style.display==='block'?'none':'block';
 $('#cf').onsubmit=e=>{e.preventDefault();const i=e.target[0],q=i.value.trim();if(!q)return;const add=(t,c='')=>{$('#log').insertAdjacentHTML('beforeend',`<div class="msg ${c}">${esc(t)}</div>`);$('#log').scrollTop=1e6};add(q,'me');i.value='';add(reply(q.toLowerCase()))};
}
/* Later: fetch('/api/chat') -> Flask -> Gemini. Never put the API key in this file. */
function reply(q){
 if(/report|form|photo|picture/.test(q))return'Open Report, choose the animal type and condition, add a clear photo, then area, address and a nearby landmark.';
 if(/bite|bitten|scratch/.test(q))return'Wash the wound with soap and running water for 15 minutes and go to a doctor or hospital immediately for anti-rabies advice.';
 if(/injur|blood|hurt|accident/.test(q))return'Keep a safe distance, do not force food or medicine, keep the area quiet and submit a report. Contact a veterinarian as soon as possible.';
 if(/food|feed|hungry|water/.test(q))return'Offer clean water in a shallow bowl and plain, suitable food. Avoid chocolate, onions and cooked bones.';
 return'I can help with reporting and general animal care. For diagnosis or treatment, please consult a veterinarian.';
}
layout();
