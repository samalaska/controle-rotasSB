let rotas = JSON.parse(localStorage.getItem("rotas")) || [];

function salvar(){ localStorage.setItem("rotas", JSON.stringify(rotas)); }
function msg(t){ msg.innerText=t; setTimeout(()=>msg.innerText="",2000); }

/* ================= LOGIN ================= */
function pedirSenha(){
const senha = prompt("Digite a senha para acessar o sistema:");
if(senha!=="1234"){ // altere aqui sua senha
alert("Senha incorreta!"); 
window.location.reload();
}
}

/* ================= ABAS ================= */
function mostrarAba(nome){
["rotas","motoristas","prazos","motoristaDetalhe","dashboard"]
.forEach(a=>document.getElementById("aba-"+a).style.display="none");
document.getElementById("aba-"+nome).style.display="block";

renderRotas();
renderMotoristas();
renderPrazos();
}

/* ================= ROTA ================= */
function criarRota(){
const nome=rotaInput.value.trim();
const motorista=motoristaInput.value.trim();
const data=dataSaida.value;
if(!nome||!motorista){ msg("Preencha rota e motorista"); return; }
if(rotas.some(r=>r.nome.toLowerCase()==nome.toLowerCase())){
msg("rota já adicionada anteriormente"); return;
}

rotas.push({nome,motorista,dataSaida:data,notas:[]});
rotaInput.value=""; motoristaInput.value=""; salvar(); renderRotas();
}

function adicionarNota(i){
const nf=prompt("Número NF:"); if(!nf) return;
rotas[i].notas.push({numero:nf,data:new Date().toISOString(),recebida:false});
salvar(); renderRotas();
}

function receberNota(r,n){ rotas[r].notas[n].recebida=true; salvar(); renderRotas(); }
function dias(data){ return Math.floor((new Date()-new Date(data))/(1000*60*60*24)); }

/* ================= RENDER ROTAS ================= */
function renderRotas(){
const termo=pesquisa.value.toLowerCase(); listaRotas.innerHTML="";
rotas.forEach((r,i)=>{
const matchR=r.nome.toLowerCase().includes(termo);
const matchN=r.notas.some(n=>n.numero.includes(termo));
if(termo && !matchR && !matchN) return;

let html=`<div class="rota">
<b>${r.nome}</b><br>👨‍✈️ ${r.motorista}<br>📅 ${r.dataSaida || "-"}
<button onclick="adicionarNota(${i})">+NF</button>
`;

r.notas.forEach((n,j)=>{
html+=`<div class="nota">NF ${n.numero} ${n.recebida?"✅":`<button onclick="receberNota(${i},${j})">Receber</button>`}</div>`;
});
html+="</div>"; listaRotas.innerHTML+=html;
});
}

/* ================= MOTORISTAS ================= */
function renderMotoristas(){
const mapa={}; listaMotoristas.innerHTML="";
rotas.forEach(r=>{ if(!mapa[r.motorista]) mapa[r.motorista]=[]; mapa[r.motorista].push(r); });
Object.keys(mapa).forEach(nome=>{
let atrasado=false;
mapa[nome].forEach(r=>r.notas.forEach(n=>{ if(!n.recebida && dias(n.data)>=7) atrasado=true; }));
listaMotoristas.innerHTML+=`<div class="motoristaCard ${atrasado?'atrasado':''}" onclick="abrirMotorista('${nome}')">👨‍✈️ ${nome} ${atrasado?"⚠️ Atrasos":""}</div>`;
});
}

function abrirMotorista(nome){
mostrarAba("motoristaDetalhe"); const div=painelMotorista;
div.innerHTML=`<h2>${nome}</h2><button onclick="exportarPDF('${nome}')">📄 Exportar PDF</button>`;
rotas.filter(r=>r.motorista===nome).forEach(r=>{
div.innerHTML+=`<div class="rota"><b>${r.nome}</b><br>Notas: ${r.notas.map(n=>n.numero).join(", ") || "Nenhuma"}</div>`;
});
}
function voltarMotoristas(){ mostrarAba("motoristas"); }

/* ================= PRAZOS ================= */
function renderPrazos(){
painelPrazos.innerHTML="";
rotas.forEach(r=>r.notas.forEach(n=>{
if(n.recebida) return;
let cor="verde"; const d=dias(n.data);
if(d>=5) cor="amarelo"; if(d>=7) cor="vermelho";
painelPrazos.innerHTML+=`<div class="nota ${cor}">${r.motorista} — ${r.nome} — NF ${n.numero} (${d} dias)</div>`;
}));
}

/* ================= DASHBOARD ================= */
function atualizarDashboard(){
let emR=0, atrasadas=0;
rotas.forEach(r=>r.notas.forEach(n=>{if(!n.recebida){ emR++; if(dias(n.data)>=7) atrasadas++; }}));
dashEmRota.innerText=emR; dashAtrasadas.innerText=atrasadas;
}

/* ================= PDF ================= */
function exportarPDF(nome){
const { jsPDF } = window.jspdf; const doc=new jsPDF(); let y=10;
doc.text("Relatório Motorista: "+nome,10,y); y+=10;
rotas.filter(r=>r.motorista===nome).forEach(r=>{
doc.text("Rota: "+r.nome,10,y); y+=8;
r.notas.forEach(n=>{doc.text("NF "+n.numero,15,y); y+=7;}); y+=5;
});
doc.save("relatorio-"+nome+".pdf");
}

renderRotas();