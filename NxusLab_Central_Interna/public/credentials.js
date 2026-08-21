const $=selector=>document.querySelector(selector);
const tbody=$("#credentials"),empty=$("#credentials-empty"),dialog=$("#credential-dialog"),unlockDialog=$("#vault-unlock-dialog");
let credentials=[],revealTimers=new Map();

const esc=value=>{const element=document.createElement("div");element.textContent=value??"";return element.innerHTML};
const fmt=value=>new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short"}).format(new Date(value.replace(" ","T")+"Z"));
const systemCell=value=>{
  const label=String(value||"").trim();
  if(!label)return "—";
  try{
    const url=new URL(label);
    if(url.protocol==="http:"||url.protocol==="https:")return `<a class="system-link" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  }catch{}
  return esc(label);
};

async function request(url,options={}){
  const response=await fetch(url,{headers:{"content-type":"application/json"},...options}),data=await response.json();
  if(response.status===401){location.replace("/login.html");throw new Error("Sessão expirada.")}
  if(!response.ok){const error=new Error(data.error||"Erro na operação.");error.code=data.code;if(data.code==="VAULT_LOCKED")openVaultUnlock();throw error}
  return data;
}

function setVaultStatus(configured,unlocked){
  $("#vault-status").classList.toggle("vault-locked",!configured||!unlocked);
  $("#vault-status strong").textContent=!configured?"Cofre bloqueado":unlocked?"Acesso confirmado":"Confirmação necessária";
  $("#vault-status small").textContent=!configured?"Configure CREDENTIALS_ENCRYPTION_KEY no servidor antes de cadastrar acessos.":unlocked?"Cofre liberado por até 15 minutos nesta sessão.":"Digite novamente a senha da Central para visualizar os dados protegidos.";
  $("#new-credential").disabled=!configured||!unlocked;
}

function openVaultUnlock(){
  $("#vault-unlock-form").reset();$("#vault-unlock-error").textContent="";setVaultStatus(true,false);
  if(!unlockDialog.open)unlockDialog.showModal();
  setTimeout(()=>$("#vault-account-password").focus(),0);
}

async function initVaultPasskey(){
  const button=$("#vault-passkey-unlock"),separator=$("#vault-passkey-separator");
  if(!button||!window.PublicKeyCredential||!window.isSecureContext)return;
  try{const status=await fetch("/api/passkeys/status").then(response=>response.json());if(!status.available)return;button.hidden=false;separator.hidden=false}catch{return}
  button.onclick=async()=>{button.disabled=true;$("#vault-unlock-error").textContent="";try{await unlockVaultWithPasskey();unlockDialog.close();await load()}catch(error){$("#vault-unlock-error").textContent=passkeyError(error)}finally{button.disabled=false}};
}

async function initialize(){
  const status=await request("/api/vault/status");
  if(!status.configured){setVaultStatus(false,false);empty.textContent="O cofre ainda não foi configurado no servidor.";empty.classList.add("show");return}
  await request("/api/vault/lock",{method:"POST",body:"{}"});
  openVaultUnlock();
}

async function load(){
  const data=await request("/api/credentials");
  credentials=data.credentials.sort((a,b)=>a.partner.localeCompare(b.partner,"pt-BR",{sensitivity:"base"})||a.service.localeCompare(b.service,"pt-BR",{sensitivity:"base"}));
  setVaultStatus(data.configured,true);syncPartners();render();
}

function syncPartners(){
  const select=$("#partner-filter"),current=select.value,partners=[...new Set(credentials.map(item=>item.partner).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  select.innerHTML='<option value="">Todas as empresas</option>'+partners.map(partner=>`<option value="${esc(partner)}">${esc(partner)}</option>`).join("");
  if(partners.includes(current))select.value=current;
}

function clearRevealTimers(){for(const timer of revealTimers.values())clearTimeout(timer);revealTimers.clear()}
function render(){
  clearRevealTimers();
  const query=$("#credential-search").value.toLowerCase(),partner=$("#partner-filter").value;
  const rows=credentials.filter(item=>(!partner||item.partner===partner)&&[item.partner,item.service,item.system,item.username].some(value=>(value||"").toLowerCase().includes(query)));
  tbody.innerHTML=rows.map(item=>`<tr><td><strong>${esc(item.partner)}</strong></td><td>${esc(item.service)}</td><td>${systemCell(item.system)}</td><td><code class="identity-code">${esc(item.username)}</code></td><td><div class="password-cell"><span id="password-${item.id}">••••••••••••</span><button class="text-action" data-reveal="${item.id}">Mostrar</button></div></td><td><small>Criada ${fmt(item.created_at)}<br>Alterada ${fmt(item.updated_at)}</small></td><td><button class="edit" data-edit="${item.id}">Editar</button></td></tr>`).join("");
  empty.classList.toggle("show",!rows.length);$("#credential-count").textContent=rows.length===credentials.length?`${credentials.length} ${credentials.length===1?"credencial":"credenciais"}`:`${rows.length} de ${credentials.length}`;
}

function openCredential(item=null){
  $("#credential-form").reset();$("#credential-id").value=item?.id||"";$("#partner").value=item?.partner||"";$("#service").value=item?.service||"";$("#system").value=item?.system||"";$("#credential-username").value=item?.username||"";$("#credential-password").required=!item;$("#password-hint").textContent=item?"Deixe em branco para manter a senha atual.":"Obrigatória para um novo acesso.";$("#credential-mode").textContent=item?"Editar credencial":"Nova credencial";$("#credential-title").textContent=item?.service||"Adicionar acesso";$("#delete-credential").hidden=!item;dialog.showModal();$("#partner").focus();
}

function hidePassword(id){
  const secret=$("#password-"+id),button=tbody.querySelector(`[data-reveal="${id}"]`);if(!secret||!button)return;
  secret.textContent="••••••••••••";secret.classList.remove("revealed-secret");button.textContent="Mostrar";clearTimeout(revealTimers.get(id));revealTimers.delete(id);
}

async function togglePassword(id){
  const secret=$("#password-"+id),button=tbody.querySelector(`[data-reveal="${id}"]`);if(!secret||!button)return;
  if(secret.classList.contains("revealed-secret")){hidePassword(id);return}
  button.disabled=true;
  try{const data=await request(`/api/credentials/${id}/reveal`,{method:"POST",body:"{}"});secret.textContent=data.password;secret.classList.add("revealed-secret");button.textContent="Ocultar";revealTimers.set(id,setTimeout(()=>hidePassword(id),30000))}catch(error){if(error.code!=="VAULT_LOCKED")alert(error.message)}finally{button.disabled=false}
}

$("#vault-unlock-form").onsubmit=async event=>{
  event.preventDefault();const button=$("#confirm-vault-unlock");button.disabled=true;$("#vault-unlock-error").textContent="";
  try{await request("/api/vault/unlock",{method:"POST",body:JSON.stringify({account_password:$("#vault-account-password").value})});unlockDialog.close();await load()}catch(error){$("#vault-unlock-error").textContent=error.message;$("#vault-account-password").select()}finally{button.disabled=false}
};

$("#new-credential").onclick=()=>openCredential();$("#credential-search").oninput=render;$("#partner-filter").onchange=render;dialog.querySelectorAll("[data-close]").forEach(button=>button.onclick=()=>dialog.close());
tbody.onclick=event=>{const edit=Number(event.target.dataset.edit),reveal=Number(event.target.dataset.reveal);if(edit)openCredential(credentials.find(item=>item.id===edit));if(reveal)togglePassword(reveal)};

$("#credential-form").onsubmit=async event=>{event.preventDefault();const id=$("#credential-id").value,payload={partner:$("#partner").value,service:$("#service").value,system:$("#system").value,username:$("#credential-username").value,password:$("#credential-password").value};try{await request(id?`/api/credentials/${id}`:"/api/credentials",{method:id?"PUT":"POST",body:JSON.stringify(payload)});dialog.close();await load()}catch(error){if(error.code!=="VAULT_LOCKED")alert(error.message)}};
$("#delete-credential").onclick=async()=>{const id=$("#credential-id").value;if(id&&confirm("Excluir permanentemente esta credencial?")){try{await request(`/api/credentials/${id}`,{method:"DELETE",body:"{}"});dialog.close();await load()}catch(error){if(error.code!=="VAULT_LOCKED")alert(error.message)}}};

initVaultPasskey();
initialize().catch(error=>{empty.textContent=error.message;empty.classList.add("show")});
