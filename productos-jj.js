// Catálogo Ferroeléctricos JJ: nombre, código y foto. SIN PRECIO todavía ("Consultar precio").
// Cuando le pongas precio en la bodega, la tienda lo toma sola (supabase-sync.js).
(function(){
  var ITEMS=[];
  var NAMES={"electrico-conduit":"Eléctrico & Conduit","griferia-banio":"Grifería & Baño","plomeria-pvc":"Plomería & Conexiones PVC","herramientas-agro":"Herramientas & Taller","ferreteria-industrial":"Ferretería & Construcción","tornilleria":"Tornillería & Fijación"};
  var ICONS={"tornilleria":"settings","herramientas-agro":"wrench","electrico-conduit":"zap","griferia-banio":"droplets","plomeria-pvc":"droplets","ferreteria-industrial":"hammer"};
  function build(a){
    var line=NAMES[a[2]]||a[2];
    return {id:a[0],name:a[1],subtitle:'Catálogo Ferroeléctricos JJ · '+line,category:a[2],categoryName:line,price:0,oldPrice:0,discount:'',rating:5.0,reviewsCount:0,isFlashDeal:false,isBestSeller:false,isNew:true,stock:999,provider:'',
      colors:[{name:'Estándar',hex:'#475569'}],sizes:['Medida Única / Estándar'],
      images:[a[3]?'img/jj/'+a[3]:'img/tipos/generico.svg'],
      description:'Producto del catálogo Ferroeléctricos JJ. Precio bajo consulta: escríbenos por WhatsApp y te cotizamos.',
      specs:['Referencia: '+a[4],'Disponibilidad: Consultar','Línea: '+line]};
  }
  if(typeof BASE_PRODUCTS==='undefined')return;
  var have={};BASE_PRODUCTS.forEach(function(p){have[p.id]=1});
  var fresh=ITEMS.filter(function(a){return !have[a[0]]}).map(build);
  fresh.forEach(function(p){BASE_PRODUCTS.push(p)});
  if(typeof PRODUCTS!=='undefined'){var h2={};PRODUCTS.forEach(function(p){h2[p.id]=1});fresh.forEach(function(p){if(!h2[p.id])PRODUCTS.push(p)});}
  if(typeof CATEGORIES!=='undefined'){
    Object.keys(NAMES).forEach(function(id){if(!CATEGORIES.some(function(x){return x.id===id}))CATEGORIES.push({id:id,name:NAMES[id],icon:ICONS[id]||'package',count:0})});
    CATEGORIES.forEach(function(c){c.count=c.id==='todas'?BASE_PRODUCTS.length:BASE_PRODUCTS.filter(function(p){return p.category===c.id}).length});}

  // --- Productos sin precio: se muestran como "Consultar precio" y no entran al carrito ---
  function ready(cb){if(typeof app!=='undefined'&&app&&app.formatPrice)return cb();setTimeout(function(){ready(cb)},100)}
  ready(function(){
    if(app.__jjWrapped)return;app.__jjWrapped=true;
    var fp=app.formatPrice.bind(app);
    app.formatPrice=function(v){return v===0?'Consultar precio':fp(v)};
    var add=app.addToCart.bind(app);
    app.addToCart=function(id,size,color,q){
      var p=(app.products||[]).find(function(x){return x.id===id});
      if(p&&!(p.price>0)){
        var wa=((window.STORE_CONFIG||{}).whatsapp||'').replace(/\D/g,'');
        if(wa){window.open('https://wa.me/'+wa+'?text='+encodeURIComponent('Hola, quiero el precio de: '+p.name+' (ref. '+id.toUpperCase()+')'),'_blank','noopener');}
        else if(app.showToast){app.showToast('Precio bajo consulta','Escríbenos para cotizar este producto.','info');}
        return;
      }
      return add(id,size,color,q);
    };
    if(app.renderProducts)try{app.renderProducts()}catch(e){}
  });
})();
