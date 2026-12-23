// Productos añadidos desde los catálogos de proveedores (precio de lista +49%, IVA y ganancia incluidos).
// Formato compacto: [id, nombre, categoría, precio COP, nota]. Se cargan después de products.js.
(function(){
  var ITEMS=[];
  var NEWCATS=[["riego-agro", "Riego & Acoples Agrícolas", "sprout"], ["sanitario-drenaje", "Sanitario & Desagües", "droplets"], ["tornilleria", "Tornillería & Fijación", "settings"], ["electrico-conduit", "Eléctrico & Conduit", "zap"], ["griferia-banio", "Grifería & Baño", "shower-head"], ["cortinas-perfiles", "Cortinas, Aluminio & Perfiles", "layers"], ["valvulas-bombeo", "Válvulas & Bombeo", "gauge"], ["abrazaderas-acoples", "Abrazaderas & Acoples Rápidos", "link"], ["cafe-beneficio", "Café & Beneficio", "coffee"]];
  var RULES=[
    [/rayo para despulpadora/,'rayo'],[/abrazadera/,'abrazadera'],
    [/juego de llaves|taladro|pulidora|disco |serrucho|destornillador|remachadora|grapadora|cuchilla|rastrillo|escoba|broca|bandeja|gorra/,'herramienta'],
    [/brocha|rodillo/,'brocha'],[/candado|cerradura/,'candado'],
    [/soldadura|limpiador|silicona|pegante|fijador|win marmol|cinta teflon/,'frasco'],
    [/\bconduit\b|\bducto\b|conduflex/,'conduit'],[/^tubo/,'tubo'],
    [/semicodo|\bcodo\b/,'codo'],[/\btee\b|silla tee|silla yee|\byee\b|cruceta|collar deriv/,'tee'],
    [/\bbuje\b|reduccion|\breductor\b/,'reduccion'],[/^tapon|tapon (liso|rosca|prueba)/,'tapon'],
    [/^adap|racor|^inserto|flanche/,'adaptador'],
    [/rejilla|tapa registro|tapa huecos|pozuelo/,'rejilla'],
    [/manguera/,'manguera'],[/aspersor|nebulizador|cortachorros|hidrante|bayoneta|ventosa|estaca/,'aspersor'],
    [/acople|galapago|granada|^bola |campana|boquilla|pieza [a-f]|resorte|empaque para/,'acople'],
    [/valvula|cheque|compuerta|flotador/,'valvula'],
    [/perilla|ducha/,'ducha'],[/llave|mezclador|registro|grifer|bebedero|chupo|pistola/,'llave'],
    [/sifon|canastilla|extensor|arbol de|agua stop|manija tanque|tapa asiento|portarrollo|accesorio bano|grapa para lavamanos|herraje/,'sifon'],
    [/canal|bajante|hidro sello/,'canal'],
    [/tuerca|arandela/,'tuerca'],[/tornillo|grapa plana/,'tornillo'],
    [/amarre|hilaza/,'amarre'],
    [/caja|tapa ciega|tapa suplemento|canaleta|terminal|curva/,'caja'],
    [/perfil|omega|vigueta|angulo|paral|lamina|codal|piragua|esquinero/,'perfil'],
    [/mineral|blanco de zinc|bolsa|alambre/,'bolsa'],
    [/union|niple|junta/,'union'],[/tubo|tuberia|plafon|soporte muro/,'tubo']
  ];
  function fold(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
  var PH=[[/^abrazadera industrial/,'ph00'],[/cremallera/,'ph02'],[/pieza c importada/,'ph04'],[/rapido pieza d/,'ph05'],[/rapido pieza e/,'ph06'],[/rapido pieza f/,'ph07'],
    [/acople macho reduccion/,'ph08'],[/acople macho.*bronce/,'ph10'],[/acople macho/,'ph09'],[/ampliador/,'ph11'],[/^tapon.*con salida/,'ph13'],
    [/^union (aluminio |bronce )?para manguera/,'ph14'],[/^union reduccion (aluminio|bronce)/,'ph15'],[/valvula de pie plastica/,'ph30'],[/valvula de pie tipo j/,'ph16'],[/granada/,'ph17'],
    [/^te para manguera/,'ph18'],[/^te hembra/,'ph19'],[/empaque para acople/,'ph20'],[/empaque para campana/,'ph32'],[/resorte para acople/,'ph33'],[/galapago/,'ph22'],
    [/macho polietileno/,'ph26'],[/^te polietileno/,'ph25'],[/acople hembra polietileno/,'ph24'],[/codo polietileno/,'ph29'],[/hidrante/,'ph28'],[/bayoneta/,'ph27'],[/^inserto para manguera/,'ph31'],
    [/aspersor sombrilla/,'ph34'],[/aspersor canon/,'ph36']];
  function imgFor(name,id){var n=fold(name);if(/^mt-/.test(id)){for(var j=0;j<PH.length;j++){if(PH[j][0].test(n))return 'img/maitec/'+PH[j][1]+'.webp'}}for(var i=0;i<RULES.length;i++){if(RULES[i][0].test(n)){var r=RULES[i][1];return 'img/tipos/'+(typeof r==='function'?r(n):r)+'.svg'}}return 'img/tipos/generico.svg'}
  var NAMES={"riego-agro": "Riego & Acoples Agrícolas", "sanitario-drenaje": "Sanitario & Desagües", "tornilleria": "Tornillería & Fijación", "electrico-conduit": "Eléctrico & Conduit", "griferia-banio": "Grifería & Baño", "cortinas-perfiles": "Cortinas, Aluminio & Perfiles", "valvulas-bombeo": "Válvulas & Bombeo", "abrazaderas-acoples": "Abrazaderas & Acoples Rápidos", "cafe-beneficio": "Café & Beneficio", "plomeria-pvc": "Plomería & Conexiones PVC", "herramientas-agro": "Herramientas & Taller", "ferreteria-industrial": "Ferretería & Construcción"};
  function build(a){
    var cat=a[2], line=NAMES[cat]||cat;
    return {id:a[0],name:a[1],subtitle:'Producto de proveedor directo para '+line.toLowerCase(),category:cat,categoryName:line,price:a[3],oldPrice:a[3],discount:'',rating:5.0,reviewsCount:0,isFlashDeal:false,isBestSeller:false,isNew:true,stock:999,provider:'',
      colors:[{name:'Estándar',hex:'#475569'}],sizes:['Medida Única / Estándar'],
      images:[imgFor(a[1],a[0])],
      description:'Producto de ferretería y construcción. '+(a[4]||'Consulta disponibilidad y envío por WhatsApp.'),
      specs:['Referencia: '+a[0].toUpperCase(),'Disponibilidad: Disponible','Línea: '+line]};
  }
  if(typeof BASE_PRODUCTS==='undefined')return;
  var have={}; BASE_PRODUCTS.forEach(function(p){have[p.id]=1});
  var fresh=ITEMS.filter(function(a){return !have[a[0]]}).map(build);
  fresh.forEach(function(p){BASE_PRODUCTS.push(p)});
  if(typeof PRODUCTS!=='undefined'){var h2={};PRODUCTS.forEach(function(p){h2[p.id]=1});fresh.forEach(function(p){if(!h2[p.id])PRODUCTS.push(p)});}
  if(typeof CATEGORIES!=='undefined'){NEWCATS.forEach(function(c){if(!CATEGORIES.some(function(x){return x.id===c[0]}))CATEGORIES.push({id:c[0],name:c[1],icon:c[2],count:0})});
    CATEGORIES.forEach(function(c){c.count=c.id==='todas'?BASE_PRODUCTS.length:BASE_PRODUCTS.filter(function(p){return p.category===c.id}).length});}
})();

// Carga el catálogo Ferroeléctricos JJ (sin precio) junto con los demás.
document.write('<script src="productos-jj.js"><\/script>');
