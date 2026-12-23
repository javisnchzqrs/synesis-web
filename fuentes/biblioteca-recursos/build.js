const fs=require('fs');const R={semaforo:'El semáforo emocional',reloj:'El reloj del niño',viaje:'Viaje a tu infancia',carta:'La carta que nadie te escribió'};
const V=process.argv[2]||'1';const hay=Object.keys(R).filter(k=>fs.existsSync('src/'+k+'.js'));
fs.rmSync('web/js',{recursive:true,force:true});
require('esbuild').buildSync({entryPoints:hay.map(k=>'src/'+k+'.js'),bundle:true,splitting:true,format:'esm',minify:true,outdir:'web/js',chunkNames:'comun-[hash]',target:'es2020',loader:{'.json':'json'},legalComments:'none'});
for(const k of hay){fs.mkdirSync('web/'+k,{recursive:true});const css=fs.existsSync('src/'+k+'.css')?'<style>'+fs.readFileSync('src/'+k+'.css','utf8')+'</style>\n':'';
fs.writeFileSync('web/'+k+'/index.html',`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>${R[k]} · Método Synesis</title>
<meta name="theme-color" content="#25302b">
<link rel="icon" href="https://app.metodosynesis.com/media/fotos/isotipo-192.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap">
<link rel="stylesheet" href="../recurso.css?v=${V}">
${css}<script type="module" src="../js/${k}.js?v=${V}"></script>
</head>
<body>
<div id="escena"><canvas aria-hidden="true"></canvas><p id="rotulo" aria-live="polite"></p></div>
<main id="hoja"></main>
</body>
</html>
`);}
console.log(fs.readdirSync('web/js').map(f=>f+' '+(fs.statSync('web/js/'+f).size/1024|0)+'K').join(', '));
