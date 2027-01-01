guard('admin');let tab=location.hash.slice(1)||'Overview',filter='';
const btn=(a,id,t,c='btn-line')=>`<button class="btn ${c} btn-sm me-1 mb-1" data-a="${a}" data-id="${id}">${t}</button>`;
const animal=id=>db.animals.find(a=>a.id===id);
const views={
Overview:()=>'<div class="row g-3 text-center">'+[['Total reports',db.reports.length],['Pending reports',db.reports.filter(r=>r.status==='Pending').length],['Active rescues',db.reports.filter(r=>['Assigned','On the way','Rescued'].includes(r.status)).length],['Adoption requests',db.adoptions.length],['Donations',db.donations.length]].map(([t,n])=>`<div class="col-6 col-lg"><div class="stat"><b>${n}</b>${t}</div></div>`).join('')+'</div><hr><h4>Recent activity</h4>'+(db.notes.slice(0,8).map(n=>`<div>${esc(n.text)} <small class="text-muted">${n.at}</small></div>`).join('')||'No activity yet.'),
Reports:()=>`<select id="rf" class="form-select w-auto mb-2" aria-label="Status filter"><option value="">All statuses</option>${[...new Set(db.reports.map(r=>r.status))].map(s=>`<option ${s===filter?'selected':''}>${s}</option>`).join('')}</select>`+table(['ID','Reporter','Animal','Area','Status','Team','Actions'],db.reports.filter(r=>!filter||r.status===filter).reverse().map(r=>[r.id,esc(userName(r.user)),esc(r.type+', '+r.condition),esc(r.area),badge(r.status),r.team?esc(userName(r.team)):'—',btn('view',r.id,'View')+(r.status==='Pending'?btn('verify',r.id,'Verify','btn-ac')+btn('reject',r.id,'Reject'):'')+(r.status==='Verified'?btn('assign',r.id,'Assign team','btn-ac'):'')+(['Shifted to shelter','Shifted to veterinarian','Closed'].includes(r.status)&&r.history.some(h=>/^(Rescued)/.test(h.status))&&!db.animals.some(a=>a.report===r.id)?btn('record',r.id,'Create animal record','btn-ac'):'')+btn('remove',r.id,'Remove')])),
Animals:()=>table(['ID','Name','Type','Shelter','Status','Actions'],db.animals.map(a=>[a.id,esc(a.name),a.type,esc(db.shelters.find(s=>s.id==a.shelter)?.name),badge(a.status),(a.status==='Under treatment'?btn('ready',a.id,'Ready for adoption','btn-ac'):'')+btn('hide',a.id,a.hidden?'Show in finder':'Hide from finder')]))+'<a class="btn btn-line" href="vet.html">Medical records</a><hr><h4>Shelters</h4>'+table(['Name','Location','Capacity',''],db.shelters.map(s=>[esc(s.name),esc(s.location),esc(s.capacity),btn('shelter',s.id,'Edit')]))+btn('shelter',0,'Add shelter','btn-ac'),
Adoptions:()=>table(['Animal','Applicant','Contact and reason','Status','Actions'],db.adoptions.map(x=>[esc(animal(x.animal).name),esc(x.name),esc(x.phone+' · '+x.address+' · '+x.why),badge(x.status),x.status==='Pending'?btn('approve',x.id,'Approve','btn-ac')+btn('deny',x.id,'Reject'):'—']),'No adoption requests.'),
Donations:()=>table(['ID','Donor','Type','Amount / Qty','Status','Usage','Actions'],db.donations.map(d=>[d.id,esc(userName(d.user)),esc(d.kind+' '+(d.item||'')),esc(d.qty),badge(d.status),esc(d.usage||'—'),(d.status==='Pending'?btn('confirm',d.id,'Confirm','btn-ac')+btn('refuse',d.id,'Reject'):'')+(d.status==='Confirmed'?btn('usage',d.id,'Record usage'):'')]),'No donation entries.'),
Users:()=>table(['Name','Email','Role','Status','Actions'],db.users.map(u=>[esc(u.name),esc(u.email),u.id===me.id?u.role:`<select class="form-select form-select-sm" data-role="${u.id}" aria-label="Role">${['user','rescue','vet','admin'].map(r=>`<option ${r===u.role?'selected':''}>${r}</option>`).join('')}</select>`,badge(u.status),u.id===me.id?'—':(u.status==='Active'?btn('block',u.id,'Block'):btn('activate',u.id,u.status==='Blocked'?'Unblock':'Approve','btn-ac'))+btn('delete',u.id,'Delete')])),
Settings:()=>`<form id="sf" class="row g-3">${[['title','Account title'],['account','Account number'],['whatsapp','WhatsApp number']].map(([k,t])=>`<div class="col-md-4"><label class="form-label">${t}</label><input class="form-control" name="${k}" value="${esc(db.settings[k])}" required></div>`).join('')}<div><button class="btn btn-ac">Save</button></div></form>`};
function draw(){$$('[data-t]').forEach(b=>b.classList.toggle('active',b.dataset.t===tab));$('#v').innerHTML=views[tab]();$('#tt').textContent=tab;
$$('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a,b.dataset.id));
if($('#rf'))$('#rf').onchange=e=>{filter=e.target.value;draw()};
$$('[data-role]').forEach(s=>s.onchange=()=>{db.users.find(u=>u.id==s.dataset.role).role=s.value;save();toast('Role updated')});
if($('#sf'))$('#sf').onsubmit=e=>{e.preventDefault();Object.assign(db.settings,formData(e.target));save();toast('Settings saved')}}
const done=()=>{save();closeModal();draw()};
function ask(title,fields,ok){modal(title,`<form id="qf">${fields}<button class="btn btn-ac mt-3">Save</button></form>`);$('#qf').onsubmit=e=>{e.preventDefault();ok(formData(e.target));done()}}
const inp=(n,l,v='')=>`<label class="form-label mt-2">${l}</label><input class="form-control" name="${n}" value="${esc(v)}" required>`;
const opt=(n,l,list)=>`<label class="form-label mt-2">${l}</label><select class="form-select" name="${n}" required>${list.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>`;
function act(a,id){const r=db.reports.find(x=>x.id===id),ad=db.adoptions.find(x=>x.id==id),d=db.donations.find(x=>x.id===id),u=db.users.find(x=>x.id==id),an=animal(id);
if(a==='view')return modal(r.id,reportInfo(r)+timeline(r));
if(a==='verify')setStatus(r,'Verified','Verified by admin');
if(a==='reject')return ask('Reject report',opt('why','Reason',['Fake report','Duplicate report','Inappropriate','Not enough information'].map(x=>({id:x,name:x}))),q=>setStatus(r,'Rejected',q.why));
if(a==='assign'){const teams=db.users.filter(x=>x.role==='rescue'&&x.status==='Active');if(!teams.length)return toast('No rescue team is available.');return ask('Assign rescue team',opt('team','Team',teams),q=>{r.team=+q.team;setStatus(r,'Assigned','Assigned to '+userName(r.team));notify(r.team,'New case '+r.id)})}
if(a==='remove'){if(!confirm('Remove this report permanently?'))return;db.reports=db.reports.filter(x=>x!==r)}
if(a==='record')return ask('Create animal record',inp('name','Name')+inp('color','Colour')+inp('age','Approx. age')+opt('shelter','Shelter',db.shelters),q=>db.animals.push({id:'SSC-A'+(++db.seq),...q,type:r.type,area:r.area,pic:r.pics[0],status:'Under treatment',date:today(),report:r.id}));
if(a==='ready')an.status='Available';
if(a==='hide')an.hidden=!an.hidden;
if(a==='shelter'){const s=db.shelters.find(x=>x.id==id);return ask(s?'Edit shelter':'Add shelter',inp('name','Name',s?.name)+inp('location','Location',s?.location)+inp('capacity','Capacity',s?.capacity),q=>s?Object.assign(s,q):db.shelters.push({id:++db.seq,...q}))}
if(a==='approve'){if(animal(ad.animal).status!=='Available')return toast('This animal is no longer available.');db.adoptions.filter(x=>x.animal===ad.animal&&x.status==='Pending').forEach(x=>{x.status=x===ad?'Approved':'Rejected';notify(x.user,'Adoption request for '+animal(x.animal).name+': '+x.status)});animal(ad.animal).status='Adopted'}
if(a==='deny'){ad.status='Rejected';notify(ad.user,'Adoption request rejected')}
if(a==='confirm'||a==='refuse'){d.status=a==='confirm'?'Confirmed':'Rejected';notify(d.user,'Donation '+d.id+': '+d.status)}
if(a==='usage')return ask('How was it used?',inp('usage','Usage details',d.usage),q=>d.usage=q.usage);
if(a==='block')u.status='Blocked';if(a==='activate')u.status='Active';
if(a==='delete'){if(!confirm('Delete this account?'))return;db.users=db.users.filter(x=>x!==u)}
done()}
$$('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});draw();
