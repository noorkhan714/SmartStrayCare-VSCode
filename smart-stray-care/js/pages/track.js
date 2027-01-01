guard('user');
function draw(){const l=db.reports.filter(r=>r.user===me.id).reverse();$('#list').innerHTML=l.map(r=>`<div class="col-lg-6" id="${r.id}"><div class="box h-100"><div class="d-flex justify-content-between"><h4>${r.id}</h4><span>${badge(r.status)}</span></div>${reportInfo(r)}${timeline(r)}${r.status==='Pending'?`<a class="btn btn-line btn-sm" href="report.html?edit=${r.id}">Edit</a> <button class="btn btn-outline-danger btn-sm" data-c="${r.id}">Cancel report</button>`:''}</div></div>`).join('')||'<div class="box text-center">No reports yet. <a href="report.html">Report an animal</a></div>';
$$('[data-c]').forEach(b=>b.onclick=()=>{if(confirm('Cancel this report?')){setStatus(db.reports.find(r=>r.id===b.dataset.c),'Cancelled','Cancelled by reporter');save();draw()}})}
draw();
