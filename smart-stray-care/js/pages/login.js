if(me)location.replace(home(me.role));
if(location.hash==='#register')$('#rt').click();
function login(email,pass){const u=db.users.find(u=>u.email===email.toLowerCase()&&u.pass===pass);if(!u)return toast('Wrong email or password.');if(u.status!=='Active')return toast('Account is '+u.status.toLowerCase()+'. Contact the admin.');localStorage.setItem('ssc_s',JSON.stringify({id:u.id,at:Date.now()}));const n=new URLSearchParams(location.search).get('next');location.href=/^(report|track|donate|adopt|profile)(\.html)?$/.test(n)&&u.role==='user'?n:home(u.role)}
$('#lf').onsubmit=e=>{e.preventDefault();const d=formData(e.target);login(d.email,d.pass)};
$('#demo').innerHTML=db.users.slice(0,4).map(u=>`<button class="btn btn-line btn-sm me-1 mb-1" data-e="${u.email}">${u.role}</button>`).join('');
$$('[data-e]').forEach(b=>b.onclick=()=>login(b.dataset.e,'Demo@123'));
$('#rf').onsubmit=e=>{e.preventDefault();const d=formData(e.target),email=d.email2.toLowerCase();
if(!/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(d.pass2))return toast('Password needs 8+ characters, a capital, a number and a symbol.');
if(db.users.some(u=>u.email===email))return toast('This email is already registered.');
const role={'Rescue team':'rescue','Veterinarian':'vet'}[d.role]||'user';
db.users.push({id:++db.seq,name:d.name,email,phone:d.phone,pass:d.pass2,role,status:role==='user'?'Active':'Awaiting approval'});save();
if(role==='user')login(email,d.pass2);else{toast('Account created. Admin approval is required.');e.target.reset()}};
$('#ff').onsubmit=e=>{e.preventDefault();toast('Demo only: email reset will work after the Flask backend is connected.')};
