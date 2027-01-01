guard('user');const f=$('#f'),edit=db.reports.find(r=>r.id===new URLSearchParams(location.search).get('edit')&&r.user===me.id&&r.status==='Pending');
let pics=edit?[...edit.pics]:[],busy=false;const show=()=>$('#pv').innerHTML=pics.map(p=>`<img src="${img(p)}" alt="Selected picture" width="100" height="80" class="rounded-3" style="object-fit:cover">`).join('');
if(edit){for(const[k,v]of Object.entries(edit))if(f.elements[k])f.elements[k].value=v;show()}else f.elements.contact.value=me.phone;
const shrink=file=>createImageBitmap(file).then(b=>{const s=Math.min(1,700/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)});
$('#pics').onchange=async e=>{const files=[...e.target.files];pics=[];show();if(files.length>3||files.some(x=>!['image/jpeg','image/png'].includes(x.type)||x.size>5e6)){e.target.value='';return toast('Only JPG or PNG, up to 3 files, 5 MB each.')}busy=true;try{pics=await Promise.all(files.map(shrink))}catch(x){toast('Could not read this picture.')}busy=false;show()};
f.onsubmit=e=>{e.preventDefault();if(busy)return toast('Pictures are still loading.');if(!pics.length)return toast('Please add at least one picture.');const d=formData(f);
if(edit){Object.assign(edit,d,{pics});if(save())location.href='track.html#'+edit.id;return}
const r={id:'R-'+(++db.seq),user:me.id,...d,pics,status:'Pending',team:null,history:[{status:'Pending',at:now(),note:'Report submitted'}]};db.reports.push(r);if(!save()){db.reports.pop();return}
f.reset();pics=[];show();modal('Report submitted',`<p>Your report ID is <b>${r.id}</b>. The admin will verify it.</p><a class="btn btn-ac" href="track.html#${r.id}">Track this report</a>`)};
