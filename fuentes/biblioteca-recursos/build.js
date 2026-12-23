// node build.js <versión>  →  web/ (completos, metodosynesis.com) y webm/ (muestra, biblioteca)
const fs=require('fs'),path=require('path'),es=require('esbuild');const V=process.argv[2]||'1';
const R={semaforo:['El semáforo emocional','semaforo-emocional'],reloj:['El reloj del niño','reloj-del-nino'],viaje:['Viaje a tu infancia','viaje-a-tu-infancia'],carta:['La carta que nadie te escribió','carta-personal']};
const ABIERTAS=['rabieta','pega','noescucha','tele'],REL=[0,1,3,4];
// En la muestra solo viaja el contenido abierto. Del resto, el título
const recorta={name:'recorta',setup(b){
 b.onLoad({filter:/semaforo\.json$/},a=>({loader:'json',contents:JSON.stringify(JSON.parse(fs.readFileSync(a.path)).map(g=>({c:g.c,l:g.l.map(s=>ABIERTAS.includes(s.k)?s:{k:s.k,sit:s.sit})})))}));
 b.onLoad({filter:/reloj\.textos\.js$/},a=>{const m={};new Function('m',fs.readFileSync(a.path,'utf8').replace(/export const (\w+) =/g,'m.$1 ='))(m);return{contents:'export const FRASES='+JSON.stringify(m.FRASES)+',CAMBIOS=[],HERRAMIENTAS=[],SITUACIONES='+JSON.stringify(m.SITUACIONES.map((s,i)=>REL.includes(i)?s:{t:s.t}))}})}};
const CABEZA=`<script src="https://app.metodosynesis.com/comun/consentimiento.js"></script>
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-W8LQ6VT3');</script>
`;
for(const mu of [false,true]){const D=mu?'webm/':'web/',J=mu?D+'js':D+'recursos/js';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(J,{recursive:true});
es.buildSync&&0;global.P=(global.P||[]).concat(es.build({entryPoints:Object.keys(R).map(k=>'src/'+k+'.js'),bundle:true,splitting:true,format:'esm',minify:true,outdir:J,chunkNames:'comun-[hash]',target:'es2020',loader:{'.json':'json'},legalComments:'none',define:{__MUESTRA__:String(mu)},plugins:mu?[recorta]:[]}).then(()=>console.log(D,fs.readdirSync(J).map(f=>f+' '+(fs.statSync(J+'/'+f).size/1024|0)+'K').join(', '))));
fs.copyFileSync('src/recurso.css',mu?D+'recurso.css':D+'recursos/recurso.css');
for(const k in R){const dir=D+(mu?k:R[k][1]),base=mu?'../':'/recursos/';fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(dir+'/index.html',`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>${R[k][0]} · Método Synesis</title>
<meta name="theme-color" content="#25302b">
<link rel="icon" href="https://app.metodosynesis.com/media/fotos/isotipo-192.png">
${mu?'':CABEZA}<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap">
<link rel="stylesheet" href="${base}recurso.css?v=${V}">
<style>${fs.readFileSync('src/'+k+'.css','utf8')}</style>
<script type="module" src="${base}js/${k}.js?v=${V}"></script>
</head>
<body>
<div id="escena"><canvas aria-hidden="true"></canvas><p id="rotulo" aria-live="polite"></p></div>
<main id="hoja"></main>
</body>
</html>
`);}
let m=fs.readFileSync('src/momento.html','utf8').replace(/<!-- Un momento para ti[\s\S]*?-->\n/,'');
if(mu){const c=fs.readFileSync('src/momento.cierre.js','utf8');m=m.replace("'<div class=\"fin\"><button class=\"texto\" id=\"otra\">","CIERRE + '<div class=\"fin\"><button class=\"texto\" id=\"otra\">").replace("$('#otra').onclick = lista;","activaCierre(); $('#otra').onclick = lista;").replace('<script>','<script>\n'+c+'</script>\n<script>').replace('</style>','.cierre{margin-top:34px;padding:24px 20px 22px;border-radius:24px;background:var(--antracita);color:var(--beige)}.cierre h2{font-size:22px}.cierre p{margin-top:8px;color:rgba(243,237,228,.84)}.cierre .boton{max-width:none;background:var(--beige);color:var(--antracita);margin-top:18px}\n</style>');if(!m.includes('CIERRE +')||!m.includes('activaCierre();'))throw 1;}
else m=m.replace('<link rel="preconnect"',CABEZA+'<link rel="preconnect"');
const dm=D+(mu?'momento':'tu-momento');fs.mkdirSync(dm,{recursive:true});fs.writeFileSync(dm+'/index.html',m);}
Promise.all(global.P);
