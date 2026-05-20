const baseOperadores = [
 {turno:"1-2", nombre:"José González Moreno", rol:"Titular", teoria:0, practica:0, estado:"En proceso", observaciones:""},
 {turno:"1-2", nombre:"Carlos Córdova", rol:"Titular", teoria:0, practica:0, estado:"En proceso", observaciones:""},
 {turno:"1-2", nombre:"Héctor Fabian Gamba", rol:"Stand By", teoria:0, practica:0, estado:"Pendiente", observaciones:"Respaldo operacional"},
 {turno:"1-2", nombre:"Alexis Godoy Contreras", rol:"Proceso Minicargador", teoria:0, practica:0, estado:"En proceso", observaciones:"Grupo 2 en proceso"},
 {turno:"1-2", nombre:"Orlando Galvez Rivera", rol:"Proceso Minicargador", teoria:0, practica:0, estado:"En proceso", observaciones:"Grupo 1 en proceso"},
 {turno:"1-2", nombre:"Nelson Reyes Cortes", rol:"Proceso Minicargador", teoria:0, practica:0, estado:"En proceso", observaciones:"Grupo 2 en proceso"},
 {turno:"3-4", nombre:"Fabian Delgado Delgado", rol:"Titular", teoria:0, practica:0, estado:"En proceso", observaciones:""},
 {turno:"3-4", nombre:"Christian Maturana", rol:"Titular", teoria:0, practica:0, estado:"En proceso", observaciones:""},
 {turno:"3-4", nombre:"Gerardo Quiroz López", rol:"Stand By", teoria:0, practica:0, estado:"Pendiente", observaciones:"Respaldo operacional"},
 {turno:"3-4", nombre:"Cristian Sandoval Vergara", rol:"Proceso Minicargador", teoria:0, practica:0, estado:"En proceso", observaciones:"Turno 3 en proceso"},
 {turno:"3-4", nombre:"Jorge Guajardo Jiménez", rol:"Proceso Minicargador", teoria:0, practica:0, estado:"En proceso", observaciones:"Turno 4 en proceso"},
 {turno:"3-4", nombre:"Juan Carrizo Reyes", rol:"Proceso Minicargador", teoria:0, practica:0, estado:"En proceso", observaciones:"Turno 3 en proceso"}
];

let data = JSON.parse(localStorage.getItem("xtreme_minicargador_data") || "null") || baseOperadores;
let chart;

function save(){ localStorage.setItem("xtreme_minicargador_data", JSON.stringify(data)); }

function promedio(o){ return Math.round(((Number(o.teoria)||0)+(Number(o.practica)||0))/2); }
function semaforo(o){
  const p = promedio(o);
  if(o.estado === "Acreditado" || p >= 80) return ["Apto","ok"];
  if(p >= 60 || o.estado === "En proceso") return ["Proceso","warn"];
  return ["Crítico","bad"];
}

function cargarSelect(){
  const sel = document.getElementById("nombre");
  sel.innerHTML = data.map(o=>`<option>${o.nombre}</option>`).join("");
}
function render(){
  const tbody = document.querySelector("#tabla tbody");
  tbody.innerHTML = "";
  data.forEach((o,i)=>{
    const [s,cls]=semaforo(o);
    tbody.innerHTML += `<tr>
      <td>${o.turno}</td><td>${o.nombre}</td><td>${o.rol}</td><td>${o.teoria}%</td><td>${o.practica}%</td>
      <td>${promedio(o)}%</td><td>${o.estado}</td><td><span class="sem ${cls}">${s}</span></td>
      <td><button onclick="editar(${i})">Editar</button><button onclick="certificado(${i})">Certificado PDF</button></td>
    </tr>`;
  });
  actualizarKPI();
}
function actualizarKPI(){
  const total=data.length, aprob=data.filter(o=>o.estado==="Acreditado" || promedio(o)>=80).length;
  const proceso=data.filter(o=>o.estado==="En proceso").length, pend=data.filter(o=>o.estado==="Pendiente").length;
  document.getElementById("kpiTotal").textContent=total;
  document.getElementById("kpiAprobados").textContent=Math.round(aprob/total*100)+"%";
  document.getElementById("kpiProceso").textContent=proceso;
  document.getElementById("kpiPendientes").textContent=pend;
  const ctx=document.getElementById("chartKpi");
  if(chart) chart.destroy();
  chart=new Chart(ctx,{type:"bar",data:{labels:["Aprobados","En proceso","Pendientes"],datasets:[{label:"Operadores",data:[aprob,proceso,pend]}]},options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}});
}

document.getElementById("formOperador").addEventListener("submit", e=>{
  e.preventDefault();
  const nombre=document.getElementById("nombre").value;
  const idx=data.findIndex(o=>o.nombre===nombre);
  data[idx]={...data[idx],
    turno:document.getElementById("turno").value,
    rol:document.getElementById("rol").value,
    teoria:Number(document.getElementById("teoria").value),
    practica:Number(document.getElementById("practica").value),
    estado:document.getElementById("estado").value,
    observaciones:document.getElementById("observaciones").value
  };
  save(); render();
});
function editar(i){
  const o=data[i];
  document.getElementById("nombre").value=o.nombre; document.getElementById("turno").value=o.turno; document.getElementById("rol").value=o.rol;
  document.getElementById("teoria").value=o.teoria; document.getElementById("practica").value=o.practica; document.getElementById("estado").value=o.estado;
  document.getElementById("observaciones").value=o.observaciones || "";
  window.scrollTo({top:0,behavior:"smooth"});
}
function certificado(i){
  const { jsPDF } = window.jspdf;
  const o=data[i], p=promedio(o);
  const doc=new jsPDF({orientation:"landscape"});
  doc.setFillColor(7,17,31); doc.rect(0,0,297,210,"F");
  doc.setTextColor(217,164,65); doc.setFontSize(15); doc.text("XTREME MINING PRO",148,28,{align:"center"});
  doc.setTextColor(255,255,255); doc.setFontSize(28); doc.text("CERTIFICADO DE COMPETENCIA OPERACIONAL",148,52,{align:"center"});
  doc.setDrawColor(217,164,65); doc.rect(22,18,253,174);
  doc.setFontSize(15); doc.text("Se certifica que:",148,78,{align:"center"});
  doc.setFontSize(24); doc.text(o.nombre,148,96,{align:"center"});
  doc.setFontSize(16); doc.text("ha cumplido el proceso de evaluación teórico-práctica para:",148,116,{align:"center"});
  doc.setFontSize(22); doc.text("OPERADOR DE MINICARGADOR",148,134,{align:"center"});
  doc.setFontSize(13); doc.text(`Turno: ${o.turno}  |  Resultado: ${o.estado}  |  Promedio: ${p}%`,148,152,{align:"center"});
  doc.setFontSize(10); doc.text(`Folio: XTM-MC-${String(i+1).padStart(3,"0")} | Fecha emisión: ${new Date().toLocaleDateString("es-CL")}`,148,171,{align:"center"});
  doc.text("______________________________",74,188,{align:"center"});
  doc.text("Responsable Operacional",74,195,{align:"center"});
  doc.text("______________________________",222,188,{align:"center"});
  doc.text("Xtreme Mining PRO",222,195,{align:"center"});
  doc.save(`Certificado_${o.nombre.replaceAll(" ","_")}.pdf`);
}
function generarInforme(){
  const { jsPDF } = window.jspdf;
  const doc=new jsPDF();
  doc.setFillColor(7,17,31); doc.rect(0,0,210,28,"F");
  doc.setTextColor(255,255,255); doc.setFontSize(15); doc.text("XTREME MINING PRO - INFORME EJECUTIVO",12,18);
  doc.setTextColor(0,0,0); doc.setFontSize(11);
  let y=42;
  doc.text("Proyecto: Certificación Operadores de Minicargador",12,y); y+=8;
  doc.text("Inicio planificado: Lunes 25 de mayo | Modalidad: 1 día teoría + 1 día práctico",12,y); y+=10;
  doc.text("Resumen de seguimiento:",12,y); y+=8;
  data.forEach(o=>{
    if(y>275){doc.addPage(); y=20;}
    doc.text(`${o.turno} | ${o.nombre} | ${o.rol} | Teoría ${o.teoria}% | Práctica ${o.practica}% | Estado: ${o.estado}`,12,y);
    y+=7;
  });
  y+=8;
  doc.text("Conclusión: controlar avance, cerrar brechas y emitir certificación individual según resultado final.",12,y);
  doc.save("Informe_Ejecutivo_Xtreme_Mining_Minicargador.pdf");
}
function exportarCSV(){
  const rows=[["Turno","Operador","Rol","Teoría","Práctica","Promedio","Estado","Observaciones"],...data.map(o=>[o.turno,o.nombre,o.rol,o.teoria,o.practica,promedio(o),o.estado,o.observaciones])];
  const csv=rows.map(r=>r.map(x=>`"${String(x).replaceAll('"','""')}"`).join(";")).join("\n");
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download="seguimiento_minicargador.csv"; a.click();
}
function resetData(){ if(confirm("¿Resetear datos?")){ data=baseOperadores; save(); render(); cargarSelect(); } }
cargarSelect(); render();
