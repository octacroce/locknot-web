/* LOCKNOT en Tienda Nube (Ipanema): generado por proyectos/locknot/03_web/armar_js_tn.py desde preview-html/locknot.js.
   El precio sale de la ficha real y la compra usa el carrito nativo de Tienda Nube (pixel y checkout incluidos). */
(function () {
  "use strict";
  document.documentElement.classList.add("lk-js");
  window.LK_OK = true;
  var CONF = window.LK_CONFIG || {};
  var BASE = CONF.cdn ? CONF.cdn.replace(/\/$/, "") + "/" : "";

  /* ---------- la ficha nativa: precio, variantes y formulario del carrito ---------- */
  var ficha = document.querySelector("#single-product[data-variants]");
  var formNativo = ficha && ficha.querySelector("#product_form");
  var variantes = [];
  try { variantes = ficha ? JSON.parse(ficha.getAttribute("data-variants")) || [] : []; } catch (e) { variantes = []; }
  function numero(v) {
    var n = typeof v === "number" ? v : parseFloat(String(v || "").replace(/[^\d.,]/g, "").replace(/\./g, "").replace(",", "."));
    return isFinite(n) && n > 0 ? n : 0;
  }

  /* ---------- PRECIOS (subidos el 10/11, opción B del usuario): se cambian solo acá y en las promos de Tienda Nube ----------
     1 par $34.900 · 2do par al 30% (2 pares, 15% OFF en Tienda Nube) con envío gratis (opción A del usuario, 30/11)
     Equipo: desde 5 pares, 40% OFF en cada par, con envío gratis y 3 cuotas sin interés */
  var PRECIO_PAR = CONF.precio || 34900;
  var precioFicha = variantes[0] ? numero(variantes[0].price_number) : 0;
  if (precioFicha && precioFicha > PRECIO_PAR / 3 && precioFicha < PRECIO_PAR * 3) PRECIO_PAR = precioFicha;
  var PACKS = { 1: PRECIO_PAR, 2: Math.round(PRECIO_PAR * 2 * 0.85) };   // 2 pares: 15% OFF en Tienda Nube (2do al 30%)
  var PAR_EQUIPO = Math.round(PRECIO_PAR * 0.6);                        // equipo: 40% OFF en Tienda Nube
  var MINIMO_EQUIPO = 5;                                    // el 40% OFF va desde 5 pares
  var CUOTAS_EQUIPO = 3;

  /* Los de la lista de la proveedora que van con logo blanco. El naranja es a pedido: mínimo 200 pares por color, falta confirmarlo. */
  var COLORES = [
    { id: "naranja", nombre: "Naranja", hex: "#FF6B1A" },
    { id: "negra", nombre: "Negro", hex: "#121216" },   // 7/11: el nombre como en Tienda Nube; el id arma el nombre de las fotos
    { id: "azul", nombre: "Azul", hex: "#1228AA" },
    { id: "verde", nombre: "Verde", hex: "#18703A" },
    { id: "fucsia", nombre: "Fucsia", hex: "#F0288C" },
    { id: "celeste", nombre: "Celeste", hex: "#1996F0" },
    { id: "roja", nombre: "Rojo", hex: "#CD2D23" }
  ];
  var BOTINES = [
    { id: "negro", nombre: "Negro" },
    { id: "azul", nombre: "Azul" },
    { id: "rojo", nombre: "Rojo" },
    { id: "fluor", nombre: "Flúor" },
    { id: "blanco", nombre: "Blanco" }
  ];

  function plata(n) { return "$" + Number(n).toLocaleString("es-AR"); }
  function color(id) { return COLORES.filter(function (c) { return c.id === id; })[0]; }
  function foto(botin, banda) { return BASE + "img/p/" + botin + "_" + banda + ".webp"; }
  /* 10/12 (usuario: "el botín negro es feo"; "esta marca es premium"): fotos de Flow en la cancha, una por color, cada una
     en su botín, con la banda igual en todas y el logo real. Las usan el probador del home y la foto del color en la ficha. */
  var CANCHA = {
    naranja: ["naranja_negro", "negro"], negra: ["negra_fluor", "flúor"], azul: ["azul_blanco", "blanco"],
    verde: ["verde_blanco", "blanco"], fucsia: ["fucsia_negro", "negro"], celeste: ["celeste_negro", "negro"],
    roja: ["roja_blanco", "blanco"]
  };
  /* 17/12 (usuario: "dejá los botines que estaban hechos con IA por ahora"): "cancha" = esas mismas. "nueva" = las de la banda
     real sobre fondo de color (medios_galeria.py color). Con cambiar esta palabra cambian la foto de la galería y las miniaturas */
  var FOTO_COLOR = "cancha";
  function fotoCancha(banda, ancho) {
    return BASE + (FOTO_COLOR === "nueva" ? "img/real/galeria-color-" + banda + "-960.webp" : "img/cancha/" + CANCHA[banda][0] + "-" + (ancho || 760) + ".webp");
  }
  function miniCancha(banda) { return BASE + "img/real/galeria-" + (FOTO_COLOR === "nueva" ? "mini-" : "par-") + banda + "-216.webp"; }
  function altCancha(banda) { return "Banda LOCKNOT " + color(banda).nombre.toLowerCase() + " sobre el nudo de un botín " + CANCHA[banda][1] + ", en la cancha"; }

  /* 30/11: con el control de stock de Tienda Nube, cada talle ofrece solo los colores que hay. Lee las variantes de la
     ficha nativa (option0 = talle, option1 = color, available). Sin datos, se ofrecen todos. Cuando haya todos los
     colores en los dos talles, aparecen solos. (Parche directo sobre este archivo: sumarlo también a
     preview-html/locknot.js y a armar_js_tn.py antes de volver a generarlo.) */
  var SINONIMO_STOCK = { negra: "negro", roja: "rojo" };
  function claveStock(t) { var s = String(t || "").trim().toLowerCase(); return SINONIMO_STOCK[s] || s; }
  function hayStock(talle, id) {
    var c = color(id);
    if (!c) return false;
    if (!variantes.length) return true;
    return variantes.some(function (v) {
      return claveStock(v.option0) === claveStock(talle) && claveStock(v.option1) === claveStock(c.nombre) &&
        v.available !== false && v.is_visible !== false;
    });
  }
  function coloresConStock(talle) {
    var lista = COLORES.filter(function (c) { return hayStock(talle, c.id); });
    return lista.length ? lista : COLORES;
  }
  function colorConStock(talle, id) { return hayStock(talle, id) ? id : coloresConStock(talle)[0].id; }

  function fichas(grupo, elegido, talle) {
    return (talle ? coloresConStock(talle) : COLORES).map(function (c) {
      return '<label class="lk-ficha" style="--c:' + c.hex + '" title="' + c.nombre + '"><input type="radio" name="' + grupo + '" value="' + c.id + '" aria-label="' + c.nombre + '"' + (c.id === elegido ? " checked" : "") + '><span></span></label>';
    }).join("");
  }

  /* 17/12: el número del botín va adentro del botón del talle (el mismo corte de la guía: hasta el 30 y del 31 en adelante) */
  var NUMERO_TALLE = { Chico: "hasta el 30", Grande: "desde el 31" };
  function talles(grupo, elegido) {
    return ["Chico", "Grande"].map(function (t) {
      return '<label><input type="radio" name="' + grupo + '" value="' + t + '"' + (t === elegido ? " checked" : "") + "><span>" + t + " <small>" + NUMERO_TALLE[t] + "</small></span></label>";
    }).join("");
  }

  /* Cambia la foto recién cuando la nueva ya está lista, para que no parpadee */
  function ponerFoto(img, src) {
    var nueva = new Image();
    var turno = (img._turno = (img._turno || 0) + 1);
    var poner = function () { if (img._turno === turno) img.src = src; };
    nueva.src = src;
    if (nueva.decode) nueva.decode().then(poner, poner);
    else nueva.onload = poner;
  }

  /* Aparece al llegar */
  var aparecen = document.querySelectorAll(".lk-rev");
  if ("IntersectionObserver" in window) {
    var verRev = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("lk-ver"); verRev.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    aparecen.forEach(function (el) { verRev.observe(el); });
  } else {
    aparecen.forEach(function (el) { el.classList.add("lk-ver"); });
  }

  /* ---------- Probador: botín y banda ---------- */
  document.querySelectorAll("[data-lk-probador]").forEach(function (caja) {
    var img = caja.querySelector("[data-foto]");
    var nombre = caja.querySelector("[data-nombre]");
    var botin = "negro", banda = "naranja", grupo = "probador";
    var pills = caja.querySelector("[data-botines]");   // 10/12: sin selector de botín, el probador usa las fotos de la cancha
    if (pills) pills.innerHTML = BOTINES.map(function (b) {
      return '<label class="lk-pill"><input type="radio" name="' + grupo + '-botin" value="' + b.id + '"' + (b.id === botin ? " checked" : "") + "><span>" + b.nombre + "</span></label>";
    }).join("");
    caja.querySelector("[data-colores]").innerHTML = fichas(grupo + "-banda", banda);
    if (caja.getAttribute("data-lk-probador") === "real") return;      // 17/12: el botín real, el fondo y el nombre gigante los maneja 32-probador-cierre.js
    function fotoProbador(id) { return pills ? foto(botin, id) : fotoCancha(id); }
    var cargadas = {};
    function precargar() {
      if (cargadas[botin]) return;
      cargadas[botin] = true;
      COLORES.forEach(function (c) { new Image().src = fotoProbador(c.id); });
    }
    caja.addEventListener("change", function (ev) {
      if (ev.target.name === grupo + "-botin") botin = ev.target.value;
      if (ev.target.name === grupo + "-banda") { banda = ev.target.value; nombre.textContent = color(banda).nombre; }
      ponerFoto(img, fotoProbador(banda));
      img.alt = pills ? "Botín " + botin + " con la banda LOCKNOT color " + color(banda).nombre.toLowerCase() : altCancha(banda);
      precargar();
    });
  });

  /* ---------- Galería: contador, flechas y miniaturas ---------- */
  var fotos = document.querySelector(".lk-fotos");
  if (fotos) {
    var galeria = fotos.closest(".lk-galeria");
    var contador = document.querySelector(".lk-contador");
    var tiraMinis = document.querySelector(".lk-miniaturas");
    var minis = document.querySelectorAll(".lk-miniaturas button");
    var total = fotos.children.length;
    /* 11/12 (usuario: "cuando piquen el anuncio y abran el celular no se nota que tiene más fotos"): flechas a los
       costados de la foto; la de la derecha late en naranja hasta que la persona pasa a otra foto. Las miniaturas
       ahora también se ven en el celu, abajo de la foto grande (la regla está en el CSS) */
    var marco = document.createElement("div");
    marco.className = "lk-fotos-marco";
    fotos.parentNode.insertBefore(marco, fotos);
    marco.appendChild(fotos);
    var flecha = function (lado, etiqueta, trazo) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lk-flecha lk-flecha-" + lado;
      b.setAttribute("aria-label", etiqueta);
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + trazo + '"/></svg>';
      marco.appendChild(b);
      return b;
    };
    var flechaAnt = flecha("ant", "Foto anterior", "M15 5l-7 7 7 7");
    var flechaSig = flecha("sig", "Foto siguiente", "M9 5l7 7-7 7");
    if (contador) marco.appendChild(contador);      // 17/12: va debajo de la flecha; arriba a la derecha tapaba el texto de las fotos
    var actual = 0, ultima = -1;
    var yaMiro = function () { if (galeria) galeria.classList.add("lk-ya-miro"); };
    var irA = function (n) {
      fotos.scrollTo({ left: Math.max(0, Math.min(total - 1, n)) * fotos.clientWidth, behavior: "smooth" });
    };
    var marcar = function () {
      var i = Math.round(fotos.scrollLeft / fotos.clientWidth);
      actual = i;
      if (i === ultima) return;
      ultima = i;
      if (contador) contador.textContent = (i + 1) + " / " + total;
      flechaAnt.classList.toggle("lk-flecha-off", i <= 0);
      flechaSig.classList.toggle("lk-flecha-off", i >= total - 1);
      if (i > 0) yaMiro();
      minis.forEach(function (b, n) { b.setAttribute("aria-current", n === i ? "true" : "false"); });
      /* en el celu la tira de miniaturas se desliza: la de la foto que se ve queda centrada */
      if (tiraMinis && minis[i] && tiraMinis.scrollWidth > tiraMinis.clientWidth + 1) {
        var rt = tiraMinis.getBoundingClientRect(), rb = minis[i].getBoundingClientRect();
        if (rb.left < rt.left + 16 || rb.right > rt.right - 16) {
          tiraMinis.scrollBy({ left: rb.left - rt.left - (rt.width - rb.width) / 2, behavior: "smooth" });
        }
      }
    };
    fotos.addEventListener("scroll", function () { window.requestAnimationFrame(marcar); }, { passive: true });
    flechaAnt.addEventListener("click", function () { yaMiro(); irA(actual - 1); });
    flechaSig.addEventListener("click", function () { yaMiro(); irA(actual + 1); });
    /* 17/12: el dedo que arranca sobre la flecha (ahí cae el pulgar) también desliza la foto */
    [flechaAnt, flechaSig].forEach(function (f) {
      var x0 = 0, y0 = 0;
      f.addEventListener("touchstart", function (ev) { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
      f.addEventListener("touchend", function (ev) {
        var dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
        if (Math.abs(dx) < 24 || Math.abs(dx) < Math.abs(dy)) return;
        if (ev.cancelable) ev.preventDefault();  // que no cuente además como un toque en la flecha
        yaMiro();
        irA(actual + (dx < 0 ? 1 : -1));
      });
    });
    minis.forEach(function (b, n) {
      b.addEventListener("click", function () { yaMiro(); irA(n); });
    });
    marcar();
    /* 17/12: "Se pone en 5 segundos": cada parte de la frase se prende cuando pasa en el video. Sin video o sin JS se lee entera */
    var cajaVideo = fotos.querySelector(".lk-foto-video");
    var videoPasos = cajaVideo && cajaVideo.querySelector("video");
    var partes = cajaVideo ? cajaVideo.querySelectorAll("p span") : [];
    if (videoPasos && partes.length === 3) {
      var paso = -1;
      videoPasos.addEventListener("timeupdate", function () {
        var t = videoPasos.currentTime, n = t < 1.6 ? 0 : t < 3.6 ? 1 : t < 6.2 ? 2 : 3;      // atás · la pasás por abajo · la estirás · ya está
        if (n === paso) return;
        paso = n;
        cajaVideo.classList.toggle("lk-en-pasos", n < 3);
        partes.forEach(function (s, i) { s.classList.toggle("lk-paso-ahora", i === n); });
      });
    }
  }

  /* ---------- Compra: un color y un talle por cada par ---------- */
  var cajaPares = document.getElementById("lk-pares");
  var pedido = { cantidad: 2, pares: [
    { color: "naranja", talle: "Chico" },
    { color: "celeste", talle: "Chico" },
    { color: "fucsia", talle: "Chico" },
    { color: "azul", talle: "Chico" }
  ] };
  /* 11/12 (usuario: "¿y si quiere comprar 3 de distintos colores, o 4?"): en la ficha se puede llevar de 1 a 4 pares,
     cada uno con su color y talle. Desde 2, Tienda Nube hace 15% OFF en cada par; desde 5 es el equipo (40% OFF) */
  var MAX_PARES = 4;
  function importePack(n) { return n <= 1 ? PRECIO_PAR : Math.round(PRECIO_PAR * n * 0.85); }

  function avisoStock(antes, ahora, talle) {
    return antes === ahora ? "" : "En " + talle.toLowerCase() + " no hay " + color(antes).nombre.toLowerCase() + ": pusimos " + color(ahora).nombre.toLowerCase() + ".";
  }

  var seguirFoto = null;      // 17/12: la foto del color de la galería, siempre en un color que está en el pedido
  function pintarPares() {
    var filas = "";
    for (var i = 0; i < pedido.cantidad; i++) {
      var p = pedido.pares[i], pedia = p.color;
      p.color = colorConStock(p.talle, p.color);
      filas += '<div class="lk-par" data-par="' + i + '">' +
        '<img class="lk-par-foto" data-foto-par src="' + miniCancha(p.color) + '" alt="" width="216" height="216">' +
        '<div class="lk-par-cabeza"><p><strong>Par ' + (i + 1) + "</strong> <span data-nombre>" + color(p.color).nombre + "</span></p>" +
        '<div class="lk-seg" role="group" aria-label="Talle del par ' + (i + 1) + '">' + talles("talle-" + i, p.talle) + "</div></div>" +
        '<div class="lk-fichas" role="group" aria-label="Color del par ' + (i + 1) + '">' + fichas("color-" + i, p.color, p.talle) + "</div>" +
        '<p class="lk-par-aviso" role="status">' + avisoStock(pedia, p.color, p.talle) + "</p></div>";
    }
    var botones = "";
    if (pedido.cantidad < MAX_PARES) {
      botones += '<button type="button" class="lk-mas-par" data-lk-sumar>Sumar otro par <span>' +
        (pedido.cantidad === 1 ? "(el 2do al 30%)" : "(15% OFF cada uno)") + "</span></button>";
    }
    if (pedido.cantidad > 2) {
      botones += '<button type="button" class="lk-menos-par" data-lk-quitar>Sacar el par ' + pedido.cantidad + "</button>";
    }
    var mas = '<div class="lk-pares-mas">' + botones + "</div>";
    if (pedido.cantidad >= MAX_PARES) {
      mas += '<a class="lk-a-equipo" href="#equipo">¿Son 5 o más? Desde 5 pares, 40% OFF: <strong>armá el equipo</strong></a>';
    }
    cajaPares.innerHTML = filas + mas;
    if (seguirFoto) seguirFoto();
  }

  /* la tarjeta del pack de 2 sigue a la cantidad elegida: "3 pares $101.745" */
  function pintarPacks() {
    var uno = document.querySelector('.lk-pack input[name="pack"][value="1"]');
    var dos = document.querySelector('.lk-pack input[name="pack"][value="2"]');
    if (uno) uno.checked = pedido.cantidad === 1;
    if (!dos) return;
    dos.checked = pedido.cantidad >= 2;
    var n = Math.max(2, pedido.cantidad);
    var tarjeta = dos.closest(".lk-pack");
    var titulo = tarjeta.querySelector("strong"), precio = tarjeta.querySelector(".lk-pack-precio"), sello = tarjeta.querySelector(".lk-pack-sello");
    if (titulo) titulo.textContent = n + " pares";
    if (precio) precio.textContent = plata(importePack(n));
    if (sello) sello.textContent = n === 2 ? "2do al 30%" : "15% OFF";
  }

  function pintarTotal() {
    pintarPacks();
    var importe = importePack(pedido.cantidad);
    var lista = PRECIO_PAR * pedido.cantidad;
    document.querySelectorAll("[data-lk-total]").forEach(function (el) { el.textContent = plata(importe); });
    var detalle = pedido.cantidad === 1 ? "1 par" : pedido.cantidad === 2 ? "2 pares: el segundo, al 30%" : pedido.cantidad + " pares: 15% OFF en cada uno";
    document.querySelectorAll("[data-lk-detalle]").forEach(function (el) { el.textContent = detalle; });
    /* 11/11 (Fran, Vértice: "cuando elijo el descuento progresivo, el número por par de arriba no se modifica"):
       con 2 pares, arriba dice $29.665 el par, con $34.900 tachado y "2 pares $59.330" */
    var conDescuento = importe < lista;
    document.querySelectorAll("[data-lk-par]").forEach(function (el) { el.textContent = plata(Math.round(importe / pedido.cantidad)); });
    /* 11/12 (usuario: "llevando 2 te queda en tanto el par, debería decir, si no se presta a confusión") */
    document.querySelectorAll("[data-lk-unidad]").forEach(function (el) { el.textContent = conDescuento ? "el par llevando " + pedido.cantidad : "el par"; });
    document.querySelectorAll("[data-lk-par-equipo]").forEach(function (el) { el.textContent = plata(PAR_EQUIPO); });
    document.querySelectorAll("[data-lk-lista]").forEach(function (el) { el.textContent = plata(PRECIO_PAR); el.hidden = !conDescuento; });
    document.querySelectorAll("[data-lk-pack-texto]").forEach(function (el) {
      el.textContent = conDescuento ? pedido.cantidad + " pares " + plata(importe) : "";
      el.hidden = !conDescuento;
    });
    /* 10/12 (usuario): "un par nada de nada; 2 pares y para arriba, envío gratis y 3 cuotas sin interés, y que la página
       lo comunique bien". Con 1 par se muestra lo que gana sumando el 2do. */
    /* 11/12 (usuario: "sí, hacelo todo"): el 10% por transferencia de Pago Nube, sobre el total elegido (el carrito lo
       descuenta del precio de los pares: 1 par $35.910, 2 pares $61.047) */
    document.querySelectorAll("[data-lk-transf]").forEach(function (el) {
      el.textContent = "o " + plata(Math.round(importe * 0.9)) + " con transferencia (10% OFF)";
      el.hidden = false;
    });
    var ahorro = document.querySelector("[data-lk-ahorro]");
    if (ahorro) {
      /* 17/12: en un renglón. "Envío gratis" y "2do al 30%" ya se leen en la tarjeta del pack, justo arriba */
      ahorro.innerHTML = pedido.cantidad >= 2
        ? "<b>Ahorrás " + plata(lista - importe) + "</b> · 3 cuotas sin interés de " + plata(Math.round(importe / 3))
        : "<b>Con 2 pares:</b> envío gratis y 3 cuotas sin interés";
      ahorro.hidden = false;
    }
  }

  if (cajaPares) {
    pintarPares();
    pintarTotal();
    /* 7/11: la foto del color ya no es la primera de la galería: se busca su lugar */
    var fotoColor = document.getElementById("lk-foto-color");
    var lugarColor = fotoColor ? Array.prototype.indexOf.call(fotoColor.parentNode.children, fotoColor) : 0;
    var miniColor = document.querySelectorAll(".lk-miniaturas button img")[lugarColor];
    var cajaCompra = document.querySelector(".lk-compra");
    var enCompu = window.innerWidth >= 900, anchoColor = enCompu && window.devicePixelRatio > 1.2 ? 1140 : 760;
    /* 17/12: el nombre, la foto del par y la de la galería siguen al color. Al tocar un color, la galería va hasta esa foto */
    var colorVisto = pedido.pares[0].color;
    var mostrarFoto = function (id) {
      colorVisto = id;
      if (miniColor) miniColor.src = miniCancha(id);
      if (!fotoColor) return;
      ponerFoto(fotoColor, fotoCancha(id, anchoColor));
      fotoColor.alt = altCancha(id);
    };
    seguirFoto = function () {
      var lleva = pedido.pares.slice(0, pedido.cantidad).some(function (p) { return p.color === colorVisto; });
      if (!lleva) mostrarFoto(pedido.pares[0].color);
    };
    var mostrarColor = function (fila, id, ir) {
      fila.querySelector("[data-nombre]").textContent = color(id).nombre;
      ponerFoto(fila.querySelector("[data-foto-par]"), miniCancha(id));
      mostrarFoto(id);
      if (ir && fotoColor && fotos) fotos.scrollTo({ left: lugarColor * fotos.clientWidth, behavior: "smooth" });
    };
    cajaPares.addEventListener("click", function (ev) {
      var sumar = ev.target.closest("[data-lk-sumar]"), quitar = ev.target.closest("[data-lk-quitar]");
      if (!sumar && !quitar) return;
      pedido.cantidad = Math.max(1, Math.min(MAX_PARES, pedido.cantidad + (sumar ? 1 : -1)));
      pintarPares();
      pintarTotal();
      var foco = cajaPares.querySelector(sumar ? "[data-lk-sumar], [data-lk-quitar]" : "[data-lk-quitar], [data-lk-sumar]");
      if (foco) foco.focus({ preventScroll: true });
    });
    cajaCompra.addEventListener("change", function (ev) {
      var nombreInput = ev.target.name || "";
      if (nombreInput === "pack") {
        pedido.cantidad = Number(ev.target.value);
        pintarPares();
        pintarTotal();
        return;
      }
      var fila = ev.target.closest("[data-par]");
      if (!fila) return;
      var par = pedido.pares[Number(fila.dataset.par)];
      var aviso = fila.querySelector(".lk-par-aviso"), antes = par.color;
      if (nombreInput.indexOf("talle-") === 0) {
        par.talle = ev.target.value;
        par.color = colorConStock(par.talle, par.color);   // si el color no viene en este talle, pasa al primero que hay, y se avisa
        fila.querySelector(".lk-fichas").innerHTML = fichas("color-" + fila.dataset.par, par.color, par.talle);
        aviso.textContent = avisoStock(antes, par.color, par.talle);
        if (par.color !== antes) mostrarColor(fila, par.color, false);
      }
      if (nombreInput.indexOf("color-") === 0) {
        par.color = ev.target.value;
        aviso.textContent = "";
        mostrarColor(fila, par.color, true);
      }
    });
    /* las fotos de los colores se bajan recién cuando la persona llega a elegir (antes, las 7 al cargar la página).
       En el celu, solo las chicas: la grande de la galería no se ve mientras se elige */
    var precargadas = false;
    var precargar = function () {
      if (precargadas) return;
      precargadas = true;
      COLORES.forEach(function (c) { new Image().src = miniCancha(c.id); if (enCompu) new Image().src = fotoCancha(c.id, anchoColor); });
    };
    ["pointerover", "touchstart", "focusin"].forEach(function (tipo) { cajaPares.addEventListener(tipo, precargar, { passive: true }); });
  }

  /* ---------- Comprar: cada par al carrito nativo, con su talle y su color ----------
     Agrupa los pares iguales y los agrega de a un grupo con LS.addToCartEnhanced (lo mismo que el botón de Ipanema),
     eligiendo antes la variante en los <select> nativos. Al terminar, lleva al carrito. */
  /* 7/11: en el panel los colores son "Negro" y "Rojo" (como los sugiere Tienda Nube); se aceptan también "Negra" y "Roja",
     por si alguien cambia el nombre de la variante */
  var MISMO_COLOR = { negra: "negro", roja: "rojo" };
  function normal(t) { var s = String(t).trim().toLowerCase(); return MISMO_COLOR[s] || s; }
  function elegirOpcion(select, texto) {
    var buscado = normal(texto);
    for (var i = 0; i < select.options.length; i++) {
      var o = select.options[i];
      if (normal(o.text) === buscado || normal(o.value) === buscado) { select.value = o.value; return true; }
    }
    return false;
  }
  function elegirVariante(par) {
    var selects = formNativo.querySelectorAll("select.js-variation-option");
    var elegidos = 0;
    Array.prototype.forEach.call(selects, function (s) {
      if (elegirOpcion(s, par.talle) || elegirOpcion(s, color(par.color).nombre)) elegidos++;
    });
    Array.prototype.forEach.call(selects, function (s) { s.dispatchEvent(new Event("change", { bubbles: true })); });
    return selects.length > 0 && elegidos === selects.length;
  }
  function cantidadNativa(n) {
    var cant = formNativo.querySelector(".js-quantity-input");
    if (!cant) {
      cant = document.createElement("input");
      cant.type = "hidden"; cant.name = "quantity";
      formNativo.appendChild(cant);
    }
    cant.value = String(n);
  }
  /* 11/12: un aviso a Meta por cada toque en Comprar (usuario: "si es una persona armando un equipo y me cuenta 7 carritos,
     de qué sirve; debería contar cuando toca comprar"). El "agregar al carrito" de Tienda Nube cuenta uno por color y talle;
     este cuenta uno por persona y por toque, con la plata del pedido. Solo desde el navegador: si el píxel está bloqueado
     (nuestras pruebas), no cuenta. */
  function avisarTocoComprar(pares) {
    try {
      if (typeof window.fbq !== "function") return;
      var n = pares.length;
      var equipo = n >= MINIMO_EQUIPO;
      window.fbq("trackCustom", "TocoComprar", {
        value: equipo ? n * PAR_EQUIPO : importePack(n), currency: "ARS", num_items: n,
        content_name: equipo ? "equipo" : (n === 1 ? "1 par" : n + " pares")
      });
    } catch (e) { /* el aviso nunca frena la compra */ }
  }
  function comprar(pares, boton) {
    if (!formNativo || !window.LS || typeof window.LS.addToCartEnhanced !== "function") {
      if (CONF.urlProducto && location.pathname.indexOf("/productos/") !== 0) location.href = CONF.urlProducto + "#comprar";
      return;
    }
    avisarTocoComprar(pares);
    var grupos = [];
    pares.forEach(function (p) {
      var g = grupos.filter(function (x) { return x.talle === p.talle && x.color === p.color; })[0];
      if (g) g.n++; else grupos.push({ talle: p.talle, color: p.color, n: 1 });
    });
    var textoBoton = boton ? boton.textContent : "";
    if (boton) { boton.textContent = "Agregando…"; boton.setAttribute("aria-busy", "true"); }
    var terminar = function (error) {
      if (boton) { boton.textContent = textoBoton; boton.removeAttribute("aria-busy"); }
      if (error) { alert("No pudimos agregar todo al carrito. Probá de nuevo o escribinos."); return; }
      location.href = formNativo.getAttribute("action") || "/comprar/";
    };
    var paso = function (i) {
      if (i >= grupos.length) return terminar();
      var g = grupos[i];
      if (!elegirVariante(g)) return terminar(new Error("variante"));
      cantidadNativa(g.n);
      window.LS.addToCartEnhanced(formNativo, "", "Agregando…", "Sin stock", true,
        function () { paso(i + 1); }, function () { terminar(new Error("carrito")); });
    };
    paso(0);
  }
  document.querySelectorAll("[data-lk-comprar]").forEach(function (b) {
    b.addEventListener("click", function (ev) {
      ev.preventDefault();
      comprar(pedido.pares.slice(0, pedido.cantidad), b);
    });
  });

  /* ---------- Armá el equipo (17/12, versión 3: la ronda real de fondo y un armador de un toque) ----------
     Usuario, 11/11: "que puedan seleccionar cuántos son en el equipo y de ahí el desplegable para poder seleccionar. Y un
     botón: si tenés dudas hablame al WhatsApp… podemos armar un carro nosotros y pasar el link".
     1) ¿Cuántos son? (5, 7, 9, 11 u otro número con − n +; desde 5 va el 40% OFF).
     2) ¿De qué color? Un toque en una banda y van todos iguales, o surtidos. ¿Qué talle? Chico o grande para todos.
     3) Una fila por jugador, por si alguno va distinto: su banda (desplegable nativo) y su talle.
     4) WhatsApp con el equipo ya escrito, y "Copiar el link": ?equipo=naranja-c2,azul-g3 abre la ficha con ese equipo armado
        (no agrega nada al carrito solo).
     En la portada no está la ficha nativa: el stock se pide a la página del producto cuando el armador se acerca, y "Comprar el
     equipo" lleva a la ficha con el mismo equipo. */
  var TALLES_EQUIPO = ["Chico", "Grande"];
  var MAX_EQUIPO = 30;
  var TAMANIOS = [5, 7, 9, 11];
  var WHATSAPP = "5492215231153";                           // el de la tienda (botón flotante y Contacto, 11/11)
  /* Link del equipo: color + c/g + cantidad. Acepta también "negro" y "rojo" (como dice el panel de Tienda Nube). */
  var ALIAS_COLOR = { negro: "negra", rojo: "roja" };
  function leerLinkEquipo(texto) {
    if (!texto) return null;
    var lista = [];
    String(texto).toLowerCase().split(/[,;\s]+/).forEach(function (pieza) {
      var m = /^([a-z]+)-([cg])(\d{1,2})$/.exec(pieza);
      if (!m) return;
      var id = ALIAS_COLOR[m[1]] || m[1];
      if (!color(id)) return;
      var n = Math.min(Number(m[3]), MAX_EQUIPO);
      for (var i = 0; i < n && lista.length < MAX_EQUIPO; i++) lista.push({ color: id, talle: m[2] === "c" ? "Chico" : "Grande" });
    });
    return lista.length >= MINIMO_EQUIPO ? lista : null;
  }
  /* la banda real de cada color, recortada de las fotos de los 7 colores en el pasto (medios_equipo.py) */
  function fotoBanda(id, ancho) { return BASE + "img/real/equipo-banda-" + id + "-" + ancho + ".webp"; }
  function ponerBanda(img, id) {
    img.srcset = fotoBanda(id, 126) + " 126w, " + fotoBanda(id, 192) + " 192w";
    img.src = fotoBanda(id, 126);
  }
  /* cuántos pares hay de ese color y talle; null = no se sabe o sin límite */
  function cuantosHay(talle, id) {
    var v = variantes.filter(function (x) { return claveStock(x.option0) === claveStock(talle) && claveStock(x.option1) === claveStock(color(id).nombre); })[0];
    return v && typeof v.stock === "number" ? v.stock : null;
  }
  /* Portada: trae las variantes de la página del producto (mismo dominio). Se guardan 10 minutos para no pedirlas de nuevo.
     Si algo falla, todo sigue como está y la ficha lo corrige al llegar. */
  function pedirStock(listo) {
    if (variantes.length || !CONF.urlProducto || !window.fetch || !window.DOMParser) return;
    var guardado = null;
    try { guardado = JSON.parse(sessionStorage.getItem("lk-stock")); } catch (e) { guardado = null; }
    if (guardado && guardado.v && guardado.v.length && Date.now() - guardado.t < 600000) { variantes = guardado.v; listo(); return; }
    window.fetch(CONF.urlProducto, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (html) {
      var nodo = html ? new DOMParser().parseFromString(html, "text/html").querySelector("#single-product[data-variants]") : null;
      var lista = nodo ? JSON.parse(nodo.getAttribute("data-variants")) : null;
      if (!lista || !lista.length) return;
      variantes = lista.map(function (v) { return { option0: v.option0, option1: v.option1, available: v.available, is_visible: v.is_visible, stock: v.stock }; });
      try { sessionStorage.setItem("lk-stock", JSON.stringify({ t: Date.now(), v: variantes })); } catch (e) { /* sin lugar: se pide de nuevo */ }
      listo();
    }).catch(function () {});
  }

  document.querySelectorAll("[data-lk-pizarra]").forEach(function (caja, nCaja) {
    var g = "eq" + nCaja;                                   // prefijo de nombres, por si hay más de un armador
    var raiz = document.documentElement;
    var quieto = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    /* arranca con 7, uno de cada color, en chico */
    var jugadores = COLORES.map(function (c) { return { color: c.id, talle: "Chico" }; });
    var desdeLink = leerLinkEquipo(new URLSearchParams(location.search).get("equipo"));
    if (desdeLink) jugadores = desdeLink;
    var tocado = !!desdeLink;                               // lo armó una persona: si el stock le cambia algo, se le avisa

    function totalPares() { return jugadores.length; }
    function paresEquipo() { return jugadores.slice(); }
    function minuscula(id) { return color(id).nombre.toLowerCase(); }
    function agrupado() {
      var grupos = [];
      jugadores.forEach(function (j) {
        var gr = grupos.filter(function (x) { return x.color === j.color && x.talle === j.talle; })[0];
        if (gr) gr.n++; else grupos.push({ color: j.color, talle: j.talle, n: 1 });
      });
      return grupos;
    }
    function resumenTexto() {
      return agrupado().map(function (x) { return x.n + " " + minuscula(x.color) + " " + x.talle.toLowerCase(); }).join(", ");
    }
    /* siempre a la ficha: ahí están el stock y el carrito */
    function linkEquipo() {
      var piezas = agrupado().map(function (x) { return x.color + "-" + (x.talle === "Chico" ? "c" : "g") + x.n; });
      return location.origin + (CONF.urlProducto || location.pathname) + "?equipo=" + piezas.join(",") + "#equipo";
    }
    /* si un color no viene en ese talle, pasa al primero que hay. Devuelve la frase para avisarlo */
    function ajustarStock() {
      var frases = [];
      jugadores.forEach(function (j) {
        var nuevo = colorConStock(j.talle, j.color);
        if (nuevo === j.color) return;
        var frase = "El " + minuscula(j.color) + " hoy no viene en talle " + j.talle.toLowerCase() + ": va " + minuscula(nuevo) + ".";
        if (frases.indexOf(frase) < 0) frases.push(frase);
        j.color = nuevo;
      });
      return frases.join(" ");
    }
    /* más pares de un color y talle que los que quedan */
    function deMas() {
      var x = agrupado().filter(function (y) { var hay = cuantosHay(y.talle, y.color); return hay !== null && y.n > hay; })[0];
      if (!x) return "";
      var hay = cuantosHay(x.talle, x.color);
      return "De " + minuscula(x.color) + " en talle " + x.talle.toLowerCase() + " quedan " + hay + " pares: pasá " + (x.n - hay) + " a otro color.";
    }
    var cambioInicial = ajustarStock();

    function dosTalles(hacer) { return TALLES_EQUIPO.map(hacer).join(""); }
    caja.innerHTML =
      '<div class="lk-eq-paso">' +
        '<h3 class="lk-eq-titulo">¿Cuántos son?</h3>' +
        '<div class="lk-eq-cuantos">' +
          '<div class="lk-eq-tam" role="group" aria-label="Cantidad de jugadores">' +
            TAMANIOS.map(function (n) { return '<button type="button" data-tam="' + n + '" aria-pressed="false">' + n + "</button>"; }).join("") +
          "</div>" +
          '<div class="lk-eq-cont" role="group" aria-label="Otro número">' +
            '<button type="button" data-menos aria-label="Un jugador menos">−</button>' +
            '<output data-cantidad aria-live="polite"></output>' +
            '<button type="button" data-mas aria-label="Un jugador más">+</button>' +
          "</div>" +
        "</div>" +
        '<p class="lk-eq-ayuda">Cada par te queda en <b>' + plata(PAR_EQUIPO) + "</b> en vez de " + plata(PRECIO_PAR) + ".</p>" +
      "</div>" +
      '<div class="lk-eq-paso">' +
        '<div class="lk-eq-cabeza"><h3 class="lk-eq-titulo">¿De qué color?</h3>' +
          '<button type="button" class="lk-eq-surtidos" data-mezclar aria-pressed="false">Surtidos</button></div>' +
        '<div class="lk-eq-tira" role="group" aria-label="Todos del mismo color">' +
          COLORES.map(function (c) {
            return '<button type="button" data-todos-color="' + c.id + '" aria-pressed="false" aria-label="Todos en ' + c.nombre.toLowerCase() + '" title="' + c.nombre + '">' +
              '<img alt="" width="192" height="128" loading="lazy" sizes="(min-width: 900px) 84px, 13vw"></button>';
          }).join("") +
        "</div>" +
        '<p class="lk-eq-ayuda">Tocá una banda y van todos iguales.</p>' +
      "</div>" +
      '<div class="lk-eq-paso">' +
        '<div class="lk-eq-cabeza"><h3 class="lk-eq-titulo">¿Qué talle?</h3>' +
          '<div class="lk-eq-talle" role="group" aria-label="Un talle para todos">' +
            dosTalles(function (t) { return '<button type="button" data-todos-talle="' + t + '" aria-pressed="false">' + t + "</button>"; }) +
          "</div></div>" +
        '<p class="lk-eq-ayuda">Chico, hasta el número 30. Grande, desde el 31.</p>' +
      "</div>" +
      '<div class="lk-eq-paso">' +
        '<p class="lk-eq-ayuda"><b>¿Alguno va distinto?</b> Cambialo en su fila.</p>' +
        '<ol class="lk-eq-filas" data-filas></ol>' +
        '<p class="lk-eq-resumen" data-chips></p>' +
      "</div>" +
      '<div class="lk-eq-barra" data-equipo-barra>' +
        '<p class="lk-eq-nota" role="status" data-equipo-aviso></p>' +
        '<p class="lk-eq-total"><small data-estado></small><b data-total-equipo></b></p>' +
        '<a class="lk-btn lk-btn-ancho" href="#equipo" data-equipo-comprar>Comprar el equipo</a>' +
      "</div>" +
      '<p class="lk-eq-incluye" data-detalle-equipo></p>' +
      '<div class="lk-eq-extra">' +
        '<a data-equipo-wa target="_blank" rel="noopener">' +
          '<svg class="lk-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>' +
          "<span>¿Dudas? <b>Escribinos por WhatsApp</b></span></a>" +
        '<button type="button" data-copiar-link>' +
          '<svg class="lk-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>' +
          "<span><b>Copiar el link</b> de este equipo</span></button>" +
        '<p class="lk-eq-link-ok" data-link-ok role="status"></p>' +
        '<input class="lk-eq-link-campo" data-link-campo type="text" readonly hidden aria-label="Link de este equipo">' +
      "</div>";

    function $(s) { return caja.querySelector(s); }
    function todos(s) { return Array.prototype.slice.call(caja.querySelectorAll(s)); }
    var lista = $("[data-filas]");
    todos("[data-todos-color]").forEach(function (b) { ponerBanda(b.querySelector("img"), b.getAttribute("data-todos-color")); });

    /* aviso corto en la barra de compra, que siempre está a la vista */
    var relojAviso = null;
    function avisar(texto, queda) {
      clearTimeout(relojAviso);
      $("[data-equipo-aviso]").textContent = texto;
      if (texto && !queda) relojAviso = setTimeout(function () { $("[data-equipo-aviso]").textContent = ""; }, 9000);
    }

    function nuevaFila(i) {
      var li = document.createElement("li");
      li.className = "lk-eq-fila";
      li.setAttribute("data-i", i);
      li.innerHTML = '<span class="lk-eq-num" aria-hidden="true">' + (i + 1) + "</span>" +
        '<span class="lk-eq-color"><img alt="" width="192" height="128" loading="lazy" sizes="(min-width: 900px) 68px, 58px"><span class="lk-eq-nombre" aria-hidden="true"></span>' +
          '<select data-color aria-label="Color del jugador ' + (i + 1) + '"></select></span>' +
        '<span class="lk-eq-talle" role="group" aria-label="Talle del jugador ' + (i + 1) + '">' +
          dosTalles(function (t) { return '<label><input type="radio" name="' + g + "-talle-" + i + '" value="' + t + '" data-talle><span>' + t + "</span></label>"; }) +
        "</span>";
      return li;
    }
    /* pone cada fila al día sin rehacerla: no parpadea ni se pierde el foco. La banda que cambia se estira */
    function pintarFilas() {
      var cambiaron = [];
      while (lista.children.length > jugadores.length) lista.removeChild(lista.lastElementChild);
      while (lista.children.length < jugadores.length) lista.appendChild(nuevaFila(lista.children.length));
      jugadores.forEach(function (j, i) {
        var li = lista.children[i], img = li.querySelector("img"), sel = li.querySelector("[data-color]");
        var hay = coloresConStock(j.talle), clave = hay.map(function (c) { return c.id; }).join();
        if (sel.getAttribute("data-hay") !== clave) {
          sel.innerHTML = hay.map(function (c) { return '<option value="' + c.id + '">' + c.nombre + "</option>"; }).join("");
          sel.setAttribute("data-hay", clave);
        }
        sel.value = j.color;
        if (li.getAttribute("data-banda") !== j.color) {
          if (li.hasAttribute("data-banda")) cambiaron.push(img);
          ponerBanda(img, j.color);
          li.querySelector(".lk-eq-nombre").textContent = color(j.color).nombre;
          li.setAttribute("data-banda", j.color);
        }
        Array.prototype.forEach.call(li.querySelectorAll("[data-talle]"), function (r) { r.checked = r.value === j.talle; });
      });
      if (quieto || !cambiaron.length) return;
      cambiaron.forEach(function (img, n) { img.classList.remove("lk-eq-estira"); img.style.setProperty("--i", Math.min(n, 12)); });
      void caja.offsetWidth;
      cambiaron.forEach(function (img) { img.classList.add("lk-eq-estira"); });
    }

    function pintar() {
      var total = totalPares(), importe = PAR_EQUIPO * total, falta = deMas();
      var mismoColor = jugadores.every(function (j) { return j.color === jugadores[0].color; });
      var mismoTalle = jugadores.every(function (j) { return j.talle === jugadores[0].talle; });
      $("[data-cantidad]").textContent = total;
      todos("[data-tam]").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.getAttribute("data-tam")) === total ? "true" : "false"); });
      $("[data-menos]").disabled = total <= MINIMO_EQUIPO;
      $("[data-mas]").disabled = total >= MAX_EQUIPO;
      todos("[data-todos-color]").forEach(function (b) {
        var id = b.getAttribute("data-todos-color");
        b.setAttribute("aria-pressed", mismoColor && jugadores[0].color === id ? "true" : "false");
        b.classList.toggle("lk-eq-no", !jugadores.some(function (j) { return hayStock(j.talle, id); }));
      });
      $("[data-mezclar]").setAttribute("aria-pressed", mismoColor ? "false" : "true");
      todos("[data-todos-talle]").forEach(function (b) { b.setAttribute("aria-pressed", mismoTalle && jugadores[0].talle === b.getAttribute("data-todos-talle") ? "true" : "false"); });
      /* el pedido en limpio, por talle: "6 en chico: 2 naranja, 1 negro…" */
      $("[data-chips]").innerHTML = TALLES_EQUIPO.map(function (t) {
        var gr = agrupado().filter(function (x) { return x.talle === t; });
        if (!gr.length) return "";
        return "<span><b>" + gr.reduce(function (s, x) { return s + x.n; }, 0) + " en " + t.toLowerCase() + ":</b> " +
          gr.map(function (x) { return x.n + "\u00a0" + minuscula(x.color); }).join(", ") + "</span>";
      }).join("") + (falta ? '<span class="lk-eq-falta">' + falta + "</span>" : "");
      $("[data-estado]").textContent = total + " pares a " + plata(PAR_EQUIPO);
      $("[data-total-equipo]").textContent = plata(importe);
      $("[data-detalle-equipo]").innerHTML = "Ahorrás <b>" + plata(PRECIO_PAR * total - importe) + "</b>. Envío gratis y " + CUOTAS_EQUIPO +
        " cuotas sin interés de " + plata(Math.round(importe / CUOTAS_EQUIPO)) + ".";
      $("[data-equipo-comprar]").href = linkEquipo();
      $("[data-equipo-wa]").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(
        "Hola! Quiero armar un equipo de " + total + " pares de LOCKNOT: " + resumenTexto() + ". ¿Me ayudan? " + linkEquipo());
      $("[data-link-ok]").textContent = "";
      $("[data-link-campo]").hidden = true;
    }

    /* Cambia la cantidad sin perder lo elegido: los nuevos siguen el color de todos (si es uno solo) o el próximo color */
    function cambiarCantidad(n) {
      n = Math.max(MINIMO_EQUIPO, Math.min(MAX_EQUIPO, n));
      var mismos = jugadores.every(function (j) { return j.color === jugadores[0].color; });
      while (jugadores.length < n) {
        var ultimo = jugadores[jugadores.length - 1];
        var hayEnTalle = coloresConStock(ultimo.talle);
        jugadores.push({ color: mismos ? ultimo.color : hayEnTalle[jugadores.length % hayEnTalle.length].id, talle: ultimo.talle });
      }
      jugadores.length = n;
      pintarFilas();
      pintar();
    }

    function copiarLink() {
      var link = linkEquipo(), campo = $("[data-link-campo]"), ok = $("[data-link-ok]");
      campo.value = link;
      /* "copiado" se dice solo si se copió; si el portapapeles no responde, queda el link a la vista para copiarlo a mano */
      var aMano = function () {
        campo.hidden = false;
        ok.textContent = "Copiá este link y mandalo: abre este mismo equipo.";
        campo.focus();
        campo.select();
      };
      if (!navigator.clipboard || !window.isSecureContext) { aMano(); return; }
      navigator.clipboard.writeText(link).then(function () {
        if (campo.value === link) ok.textContent = "Listo, link copiado. Pegalo en WhatsApp: abre este mismo equipo.";
      }, aMano);
    }

    caja.addEventListener("click", function (ev) {
      var b = ev.target.closest("button, a");
      if (!b) return;
      if (b.hasAttribute("data-copiar-link")) { copiarLink(); return; }
      if (b.hasAttribute("data-equipo-comprar")) {
        ev.preventDefault();
        if (totalPares() < MINIMO_EQUIPO) return;
        var falta = deMas();
        if (falta) { avisar(falta); return; }
        if (!formNativo && CONF.urlProducto) { location.href = linkEquipo(); return; }   // portada: la ficha abre con este equipo
        comprar(paresEquipo(), b);
        return;
      }
      var aviso = "";
      if (b.hasAttribute("data-tam")) cambiarCantidad(Number(b.getAttribute("data-tam")));
      else if (b.hasAttribute("data-mas") || b.hasAttribute("data-menos")) cambiarCantidad(totalPares() + (b.hasAttribute("data-mas") ? 1 : -1));
      else if (b.hasAttribute("data-mezclar")) {
        jugadores.forEach(function (j, i) { var l = coloresConStock(j.talle); j.color = l[i % l.length].id; });
      } else if (b.hasAttribute("data-todos-color")) {
        var id = b.getAttribute("data-todos-color");
        var viene = TALLES_EQUIPO.filter(function (t) { return hayStock(t, id); });
        var sinEse = jugadores.filter(function (j) { return !hayStock(j.talle, id); }).length;
        jugadores.forEach(function (j) { if (hayStock(j.talle, id)) j.color = id; });
        if (sinEse) aviso = viene.length ? "El " + minuscula(id) + " hoy viene solo en talle " + viene[0].toLowerCase() + "." + (sinEse < totalPares() ? " Los demás quedaron como estaban." : "") : "Hoy no quedan bandas en " + minuscula(id) + ".";
      } else if (b.hasAttribute("data-todos-talle")) {
        jugadores.forEach(function (j) { j.talle = b.getAttribute("data-todos-talle"); });
        aviso = ajustarStock();
      } else return;
      tocado = true;
      pintarFilas();
      pintar();
      avisar(aviso);
    });

    caja.addEventListener("change", function (ev) {
      var s = ev.target, fila = s.closest("[data-i]");
      if (!fila) return;
      var j = jugadores[Number(fila.getAttribute("data-i"))], aviso = "";
      if (s.hasAttribute("data-color")) j.color = s.value;
      if (s.hasAttribute("data-talle")) { j.talle = s.value; aviso = ajustarStock(); }
      tocado = true;
      pintarFilas();
      pintar();
      avisar(aviso);
    });

    pintarFilas();
    pintar();

    /* portada: el stock de la ficha llega cuando el armador se acerca a la pantalla */
    if (!ficha) {
      var conStock = function () {
        var cambio = ajustarStock();
        pintarFilas();
        pintar();
        if (cambio && tocado) avisar(cambio);
      };
      if ("IntersectionObserver" in window) {
        var verCerca = new IntersectionObserver(function (e) {
          if (!e.some(function (x) { return x.isIntersecting; })) return;
          verCerca.disconnect();
          pedirStock(conStock);
        }, { rootMargin: "900px 0px" });
        verCerca.observe(caja);
      } else pedirStock(conStock);
    }

    if ("IntersectionObserver" in window) {
      /* con la barra de compra a la vista, el WhatsApp flotante y el aviso de cookies se corren (25-equipo.css) */
      new IntersectionObserver(function (e) { raiz.classList.toggle("lk-eq-encima", e[e.length - 1].isIntersecting); }).observe($("[data-equipo-barra]"));
      /* el reflector de la ronda se prende cuando la foto aparece */
      var ronda = (caja.closest("section") || document).querySelector("[data-lk-ronda]");
      if (ronda && !quieto) {
        var foto = ronda.querySelector("img");
        ronda.classList.add("lk-eq-apagada");
        var verRonda = new IntersectionObserver(function (e) {
          if (!e[e.length - 1].isIntersecting) return;
          verRonda.disconnect();
          var prender = function () { ronda.classList.remove("lk-eq-apagada"); ronda.classList.add("lk-eq-prendida"); };
          if (!foto || foto.complete) prender();
          else { foto.addEventListener("load", prender); foto.addEventListener("error", prender); }
        }, { threshold: 0.35 });
        verRonda.observe(ronda);
      }
    }

    /* abierto desde un link de equipo: baja hasta el armador, con la barra de comprar a mano */
    if (desdeLink && nCaja === 0) {
      avisar(cambioInicial || "Tu equipo ya está armado. Revisalo y tocá Comprar.", true);
      var seMovio = false, llego = Date.now();
      ["touchstart", "wheel", "keydown", "mousedown"].forEach(function (t) { window.addEventListener(t, function () { seMovio = true; }, { passive: true, once: true }); });
      /* baja enseguida, sin esperar a los scripts de la tienda; repite por si algo de arriba cargó tarde, pero a los 4 s ya no mueve nada */
      var bajar = function () { if (!seMovio && Date.now() - llego < 4000) caja.scrollIntoView({ block: "start", behavior: "instant" }); };
      var repetir = function () { setTimeout(bajar, 150); setTimeout(bajar, 900); };
      bajar(); repetir();
      window.addEventListener("load", repetir);
    }
  });

  /* ---------- Qué talle le va ---------- */
  /* Números argentinos (8/11, usuario: "al 24, 25 ponelo talle chiquito y para más grande talle grande, completá todos"):
     hasta el 30, chico; del 31 en adelante, grande. */
  var TALLES = { desde: 18, chicoHasta: 30, hasta: 46 };
  var numeros = document.getElementById("lk-numeros");
  var resultado = document.getElementById("lk-resultado");
  if (numeros && resultado) {
    var titulo = resultado.querySelector("b");
    var detalle = resultado.querySelector("p");
    var elegir = resultado.querySelector("button");
    var talleElegido = null;
    for (var n = TALLES.desde; n <= TALLES.hasta; n++) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = n;
      b.setAttribute("aria-pressed", "false");
      b.dataset.n = n;
      numeros.appendChild(b);
    }
    numeros.addEventListener("click", function (ev) {
      var boton = ev.target.closest("button");
      if (!boton) return;
      numeros.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === boton ? "true" : "false"); });
      var num = Number(boton.dataset.n);
      if (num < TALLES.desde || num > TALLES.hasta) {
        talleElegido = null;
        titulo.textContent = "Escribinos";
        detalle.textContent = "Para el " + num + " todavía no la probamos. Preguntanos antes de comprar.";
        elegir.hidden = true;
      } else {
        talleElegido = num <= TALLES.chicoHasta ? "Chico" : "Grande";
        titulo.textContent = talleElegido;
        detalle.textContent = "Para el número " + num + " va la banda " + talleElegido.toLowerCase() + ".";
        elegir.hidden = false;
        elegir.textContent = "Elegir talle " + talleElegido.toLowerCase();
      }
    });
    elegir.addEventListener("click", function () {
      pedido.pares.forEach(function (p) { p.talle = talleElegido; });
      if (cajaPares) pintarPares();
      document.getElementById("comprar").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ---------- Barra fija: aparece cuando ya se pasó el botón de compra, y se va en el equipo y en el cierre ---------- */
  var fija = document.querySelector(".lk-fija");
  var botonCompra = document.querySelector("#comprar .lk-btn");
  if (fija && botonCompra) {
    var tapan = [document.querySelector(".lk-cierre"), document.getElementById("equipo")].filter(Boolean);
    var pintarFija = function () {
      var yaPaso = botonCompra.getBoundingClientRect().bottom <= 0;
      var tapada = tapan.some(function (el) {
        var r = el.getBoundingClientRect();
        return r.top < window.innerHeight && r.bottom > 0;
      });
      fija.classList.toggle("lk-ver", yaPaso && !tapada);
    };
    window.addEventListener("scroll", function () { window.requestAnimationFrame(pintarFija); }, { passive: true });
    window.addEventListener("resize", pintarFija);
    pintarFija();
  }
  /* ---------- Videos cortos (7/11): mudos y en loop; se bajan recién cuando aparecen en pantalla y se pausan al salir.
     Con "reducir movimiento" quedan quietos, en el póster. ---------- */
  var videos = document.querySelectorAll("video[data-src]");
  if (videos.length && "IntersectionObserver" in window &&
      !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var verVideo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.getAttribute("src")) v.setAttribute("src", v.getAttribute("data-src"));
          var jugar = v.play();
          if (jugar && jugar.catch) jugar.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    videos.forEach(function (v) { verVideo.observe(v); });
  }
  /* ---------- Aviso de cookies del tema (8/11, igual que en Axily): se ve recién cuando la persona baja y se esconde
     mientras el botón principal de compra está en pantalla ---------- */
  var raizCookies = document.documentElement, rafCookies = null;
  var botonPrincipal = document.querySelector("#comprar [data-lk-comprar]") || document.querySelector(".lk-hero .lk-btn");
  var chequearCookies = function () {
    rafCookies = null;
    var r = botonPrincipal && botonPrincipal.getBoundingClientRect();
    var tapaCompra = !!r && r.top < window.innerHeight && r.bottom > 0;
    raizCookies.classList.toggle("lk-cookies-espera", window.scrollY < window.innerHeight * 0.5 || tapaCompra);
  };
  window.addEventListener("scroll", function () { if (!rafCookies) rafCookies = window.requestAnimationFrame(chequearCookies); }, { passive: true });
  window.addEventListener("resize", chequearCookies);
  chequearCookies();
  /* ---------- Botón de WhatsApp del tema (12/11): en el celu tapaba la tarjeta "2 pares". Se esconde mientras el
     cuadro de compra está en pantalla y vuelve cuando la persona baja (la regla está en locknot.css) ---------- */
  var cuadroCompra = document.querySelector(".lk-compra"), rafWa = null;
  if (cuadroCompra) {
    var chequearWa = function () {
      rafWa = null;
      var r = cuadroCompra.getBoundingClientRect();
      document.documentElement.classList.toggle("lk-wa-espera", r.top < window.innerHeight && r.bottom > 0);
    };
    window.addEventListener("scroll", function () { if (!rafWa) rafWa = window.requestAnimationFrame(chequearWa); }, { passive: true });
    window.addEventListener("resize", chequearWa);
    chequearWa();
  }
  /* ---------- lo que usan los scripts de cada sección (30-*.js) ---------- */
  window.LK = { COLORES: COLORES, BASE: BASE, CONF: CONF, PRECIO_PAR: PRECIO_PAR, PACKS: PACKS, PAR_EQUIPO: PAR_EQUIPO, plata: plata, color: color, fotoCancha: fotoCancha, hayStock: hayStock, coloresConStock: coloresConStock, colorConStock: colorConStock, comprar: comprar, hayFicha: !!ficha };
  document.dispatchEvent(new Event("lk:listo"));
})();


/* ==================== PORTADA (17/12) ==================== */
(function () {
  "use strict";
  var caja = document.querySelector(".lk-portada");
  if (!caja) return;
  var LK = window.LK || {}, video = caja.querySelector(".lk-portada-video"), lienzo = caja.querySelector(".lk-portada-lienzo");
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)"), compu = window.matchMedia("(min-width: 700px)");

  /* los montos salen de la misma cuenta que la ficha (el HTML trae los de hoy por si no hay JavaScript) */
  if (LK.plata && LK.PACKS) {
    var montos = { lista: LK.PACKS[1], par: LK.PACKS[2] / 2, pack: LK.PACKS[2] };
    Object.keys(montos).forEach(function (k) { var e = caja.querySelector('[data-lk-portada="' + k + '"]'); if (e) e.textContent = LK.plata(montos[k]); });
  }

  /* el video se pide enseguida, salvo con ahorro de datos, una conexión muy lenta o movimiento reducido: ahí queda la foto */
  function conviene() { var c = navigator.connection || {}; return !quieto.matches && !c.saveData && !/(^|-)2g$/.test(c.effectiveType || ""); }
  var enPantalla = true;
  function poner() {
    if (!video) return;
    if (!conviene()) { video.pause(); caja.classList.remove("lk-portada-anda"); return; }
    var src = video.getAttribute(compu.matches ? "data-compu" : "data-celu");
    if (video.getAttribute("src") !== src) { caja.classList.remove("lk-portada-anda"); video.setAttribute("src", src); video.muted = true; }
    if (enPantalla) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }      // con batería baja el iPhone no arranca: queda la foto
  }
  if (video) {
    video.addEventListener("playing", function () { caja.classList.add("lk-portada-anda"); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { enPantalla = e[0].isIntersecting; if (enPantalla) poner(); else video.pause(); }, { threshold: .05 }).observe(lienzo);
    if (compu.addEventListener) { compu.addEventListener("change", poner); quieto.addEventListener("change", poner); }
    poner();
  }

  /* en el celu el botón flotante de WhatsApp tapaba la punta de "Comprar": se esconde mientras ese bloque está en pantalla
     (la regla ya existe en el CSS de la base: es la misma que usa el cuadro de compra de la ficha) */
  var compra = caja.querySelector(".lk-portada-compra");
  if (compra && "IntersectionObserver" in window && !document.querySelector(".lk-compra")) new IntersectionObserver(function (e) { document.documentElement.classList.toggle("lk-wa-espera", e[0].isIntersecting); }).observe(compra);

  /* profundidad al deslizar: la cancha se queda un poco atrás */
  var pedido = null, ultimo = -1;
  function mover() {
    pedido = null;
    var alto = lienzo.offsetHeight || 1, b = quieto.matches ? 0 : Math.max(0, Math.min(1, window.scrollY / alto));
    if (Math.abs(b - ultimo) < .002) return;
    ultimo = b; caja.style.setProperty("--lk-baja", b.toFixed(3));
  }
  window.addEventListener("scroll", function () { if (!pedido && (window.scrollY < lienzo.offsetHeight * 1.3 || ultimo < 1)) pedido = window.requestAnimationFrame(mover); }, { passive: true });
  window.addEventListener("resize", mover);
  mover();
})();

/* "Este se desata. Este no." entra en dos tiempos al llegar (17/12). Sin JavaScript o con movimiento reducido se ve todo de entrada. */
(function () {
  "use strict";
  var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lienzos = document.querySelectorAll(".lk-desata-lienzo");
  if (quieto || !lienzos.length || !("IntersectionObserver" in window)) return;
  var mira = new IntersectionObserver(function (vistos) {
    vistos.forEach(function (v) {
      if (!v.isIntersecting) return;
      v.target.classList.remove("lk-desata-espera");
      mira.unobserve(v.target);
    });
  }, { threshold: 0.4 });
  Array.prototype.forEach.call(lienzos, function (l) { l.classList.add("lk-desata-espera"); mira.observe(l); });
})();

/* "Se pone en 5 segundos." (17/12): el reloj ya viene adentro del video. Acá se enciende el paso que toca, se salta a un paso y se pausa.
   El video lo carga y lo reproduce 10-tienda.js cuando aparece en pantalla; con movimiento reducido queda la foto y arranca solo si la persona lo pide. */
(function () {
  "use strict";
  var DESDE = [0, 1.6, 3.65], HASTA = [1.6, 3.65, 6.3];      // segundos del clip: ata / pasa la banda por abajo / la estira sobre el nudo (a los 6,3 el reloj frena en 4,7)
  Array.prototype.forEach.call(document.querySelectorAll(".lk-como"), function (caja) {
    var video = caja.querySelector("video"), pausa = caja.querySelector(".lk-como-pausa"), pasos = caja.querySelectorAll(".lk-como-paso");
    if (!video || !pausa) return;
    var palabra = pausa.querySelector("[data-lk-pausa]"), frenado = false, pedido = null, ultimo = -1;        // frenado: lo paró la persona, y el "apareció en pantalla" no lo tiene que arrancar de nuevo
    if (window.matchMedia && window.matchMedia("(min-width: 700px)").matches) video.setAttribute("data-src", video.getAttribute("data-compu"));      // el corte de la compu es más ancho

    function pintar() {
      var t = video.currentTime || 0, n = t < DESDE[1] ? 0 : t < DESDE[2] ? 1 : 2, i;
      for (i = 0; i < pasos.length; i++) pasos[i].style.setProperty("--lk-lleno", Math.max(0, Math.min(1, (t - DESDE[i]) / (HASTA[i] - DESDE[i]))).toFixed(3));
      if (n === ultimo) return;
      ultimo = n;
      for (i = 0; i < pasos.length; i++) {
        pasos[i].classList.toggle("lk-va", i === n);
        if (i === n) pasos[i].firstElementChild.setAttribute("aria-current", "step"); else pasos[i].firstElementChild.removeAttribute("aria-current");
      }
    }
    function seguir() { pintar(); pedido = video.paused ? null : window.requestAnimationFrame(seguir); }
    function arrancar() {
      frenado = false;
      video.muted = true;
      if (!video.getAttribute("src")) video.setAttribute("src", video.getAttribute("data-src"));
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
    function boton(corre) { caja.classList.toggle("lk-como-corre", corre); palabra.textContent = corre ? "Pausar" : "Reproducir"; }

    video.addEventListener("play", function () { if (frenado) video.pause(); else boton(true); });
    video.addEventListener("playing", function () { caja.classList.add("lk-como-anda"); if (!pedido) seguir(); });
    video.addEventListener("pause", function () { boton(false); });
    video.addEventListener("seeked", pintar);
    pausa.addEventListener("click", function () { if (video.paused) arrancar(); else { frenado = true; video.pause(); } });
    Array.prototype.forEach.call(caja.querySelectorAll("[data-lk-ir]"), function (b) {
      b.addEventListener("click", function () {
        var t = Number(b.getAttribute("data-lk-ir")) + .02;
        arrancar();
        if (video.readyState > 0) video.currentTime = t;
        else video.addEventListener("loadedmetadata", function ir() { video.removeEventListener("loadedmetadata", ir); video.currentTime = t; });
      });
    });
    pausa.hidden = false;
  });
})();


/* ==================== "MIRÁ CÓMO QUEDA" Y LOS CIERRES (17/12) ==================== */
(function () {
  "use strict";
  var LK = window.LK || {}, quieto = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- profundidad al deslizar: --lk-mov va de 1 (la sección entra por abajo) a -1 (se va por arriba); cada capa se corre distinto ---------- */
  var capas = [].slice.call(document.querySelectorAll(".lk-prob-escena, .lk-juego-escena, .lk-cierre-escena")), pedido = null;
  function mover() {
    pedido = null;
    var v = window.innerHeight;
    capas.forEach(function (c) {
      var r = c.getBoundingClientRect();
      if (r.bottom < -80 || r.top > v + 80) return;
      c.style.setProperty("--lk-mov", quieto.matches ? "0" : Math.max(-1, Math.min(1, (r.top + r.height / 2 - v / 2) / ((v + r.height) / 2))).toFixed(3));
    });
  }
  function pedir() { if (!pedido) pedido = window.requestAnimationFrame(mover); }
  if (capas.length) { window.addEventListener("scroll", pedir, { passive: true }); window.addEventListener("resize", pedir); mover(); }

  /* ---------- la ficha arranca en el color que se eligió en la portada (?color=azul) ---------- */
  var pide = /[?&]color=([a-z]+)/.exec(window.location.search);
  if (pide && LK.hayFicha) {
    var boton = function () { return document.querySelector('.lk-compra input[name="color-0"][value="' + pide[1] + '"]'); };
    if (!boton()) { var grande = document.querySelector('.lk-compra input[name="talle-0"][value="Grande"]'); if (grande && LK.color && LK.color(pide[1])) grande.click(); }      // ese color no está en chico
    if (boton() && !boton().checked) boton().click();
  }

  /* ---------- "Mirá cómo queda" ----------
     Tres capas: la foto de cancha, el nombre del color y, en la compu, la pierna y el botín de esa misma foto por delante del nombre.
     Con la clase lk-probador-recorte en la sección, en vez de la foto va el botín sin fondo (color-<id>.webp): hoy está apagado. */
  var caja = document.querySelector('[data-lk-probador="real"]');
  if (!caja || !LK.color) return;
  var escena = caja.querySelector(".lk-prob-escena"), atras = caja.querySelector(".lk-prob-foto"), adelante = caja.querySelector(".lk-prob-adelante");
  var nombre = caja.querySelector("[data-nombre]"), palabra = caja.querySelector(".lk-prob-palabra"), ir = caja.querySelector("[data-ir]"), IR = ir.getAttribute("href");
  var radios = [].slice.call(caja.querySelectorAll("[data-colores] input")), ids = radios.map(function (r) { return r.value; });
  var MEDIOS = atras.getAttribute("data-medios"), SIZES = caja.querySelector("[data-foto]").getAttribute("sizes"), ancha = window.matchMedia("(min-width: 641px)"), RECORTE = caja.classList.contains("lk-probador-recorte");
  var actual = caja.getAttribute("data-color"), turno = 0;
  var PARTE = { naranja: 3, negra: 2, azul: 2, verde: 3, fucsia: 3, celeste: 4, roja: 2 };      // en la compu la pierna pasa por el medio del nombre: cuántas letras quedan de cada lado

  /* los montos salen de la misma cuenta que la ficha (el HTML trae los de hoy por si no hay JavaScript) */
  if (LK.plata && LK.PACKS) {
    var montos = { lista: LK.PACKS[1], par: LK.PACKS[2] / 2, pack: LK.PACKS[2] };
    Object.keys(montos).forEach(function (k) { var e = caja.querySelector('[data-monto="' + k + '"]'); if (e) e.textContent = LK.plata(montos[k]); });
  }

  function imagen(id, delante) {
    var im = document.createElement("img"), anchos = RECORTE ? [560, 900] : delante ? [760, 1140] : [480, 760, 1140];
    var base = RECORTE ? MEDIOS + "color-" + id + "-" : delante ? MEDIOS + "probador-adelante-" + id + "-" : LK.fotoCancha(id).replace(/\d+\.webp$/, "");
    im.sizes = SIZES; im.srcset = anchos.map(function (w) { return base + w + ".webp " + w + "w"; }).join(", "); im.src = base + anchos[RECORTE || delante ? 0 : 1] + ".webp";
    im.draggable = false; im.alt = delante ? "" : "Banda LOCKNOT de color " + LK.color(id).nombre.toLowerCase() + " puesta sobre el nudo del botín, en la cancha";
    return im;
  }
  function toma(id, im) { var d = document.createElement("div"); d.className = "lk-prob-toma"; d.setAttribute("data-color", id); d.appendChild(im); return d; }
  function lista(im) { return im.decode ? im.decode().then(null, function () { /* si no carga, se muestra igual */ }) : new Promise(function (r) { im.onload = im.onerror = r; }); }

  /* las otras seis se piden recién cuando la sección está por aparecer, de a una y empezando por las vecinas */
  var pedidas = !!(navigator.connection || {}).saveData;
  function precargar() {
    if (pedidas) return;
    pedidas = true;
    var i = ids.indexOf(actual), n = ids.length, cola = [];
    for (var d = 1; d <= n / 2; d++) { cola.push(ids[(i + d) % n]); cola.push(ids[(i - d + n) % n]); }
    (function otra() { var id = cola.shift(); if (id) Promise.all([lista(imagen(id)), conAdelante() ? lista(imagen(id, true)) : 0]).then(otra); })();
  }
  if ("IntersectionObserver" in window) { var cerca = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { cerca.disconnect(); delantera(); precargar(); } }, { rootMargin: "600px 0px" }); cerca.observe(caja); }

  /* la capa de adelante existe solo de tablet para arriba */
  function conAdelante() { return ancha.matches && !RECORTE; }
  function delantera() {
    if (!conAdelante() || adelante.firstChild) return;
    var id = actual, im = imagen(id, true);
    lista(im).then(function () { if (id === actual && !adelante.firstChild) adelante.appendChild(toma(id, im)); });
  }
  if (ancha.addEventListener) ancha.addEventListener("change", delantera);
  if (RECORTE) cambiarFoto(actual);

  /* fundido limpio: la foto nueva aparece arriba de la vieja, que se va cuando ya no se ve */
  function fundir(capa, nueva, dura) {
    var viejas = [].slice.call(capa.children); capa.appendChild(nueva);
    function sacar() { viejas.forEach(function (v) { if (v.parentNode === capa) capa.removeChild(v); }); }
    if (!dura || !nueva.animate) sacar(); else nueva.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dura, easing: "ease-out" }).onfinish = sacar;
  }
  function cambiarFoto(id) {
    var mio = ++turno, im = imagen(id), im2 = conAdelante() ? imagen(id, true) : null;
    Promise.all([lista(im), im2 ? lista(im2) : 0]).then(function () {
      if (mio !== turno) return;
      var dura = quieto.matches ? 0 : 360, vieja = atras.querySelector("[data-foto]");
      if (vieja) vieja.removeAttribute("data-foto");
      im.setAttribute("data-foto", ""); fundir(atras, toma(id, im), dura);
      if (im2) fundir(adelante, toma(id, im2), dura); else adelante.textContent = "";
    });
  }

  /* el nombre viejo se hunde y el nuevo sale del mismo renglón */
  function cambiarPalabra(id) {
    [].forEach.call(escena.querySelectorAll(".lk-prob-palabra"), function (p) { if (p !== palabra) p.parentNode.removeChild(p); });
    var vieja = palabra, nueva = vieja.cloneNode(true);
    var n = LK.color(id).nombre, trozos = nueva.children;
    nueva.setAttribute("data-color", id); trozos[0].textContent = n.slice(0, PARTE[id]); trozos[1].textContent = n.slice(PARTE[id]);
    vieja.parentNode.insertBefore(nueva, vieja.nextSibling); palabra = nueva;
    if (quieto.matches || !nueva.animate) { vieja.parentNode.removeChild(vieja); return; }
    function mover(p, de, a, como) { return [].map.call(p.children, function (i) { return i.animate([{ transform: de }, { transform: a }], como); })[0]; }
    mover(vieja, "none", "translateY(104%)", { duration: 190, easing: "cubic-bezier(.5, 0, .8, .5)", fill: "forwards" }).onfinish = function () { if (vieja.parentNode) vieja.parentNode.removeChild(vieja); };
    mover(nueva, "translateY(104%)", "none", { duration: 460, delay: 150, easing: "cubic-bezier(.16, .9, .24, 1)", fill: "backwards" });
  }

  function cambiar(id) {
    if (id === actual || ids.indexOf(id) < 0) return;
    actual = id; caja.setAttribute("data-color", id); nombre.textContent = LK.color(id).nombre;
    radios.forEach(function (r) { r.checked = r.value === id; });
    ir.setAttribute("href", IR + (IR.indexOf("?") < 0 ? "?" : "&") + "color=" + id);
    cambiarPalabra(id); cambiarFoto(id); precargar();
  }
  caja.addEventListener("change", function (ev) { if (ev.target.name === "probador-banda") cambiar(ev.target.value); });

  /* deslizar con el dedo (o arrastrar con el mouse) pasa de color; para arriba y para abajo la página se sigue moviendo */
  var desde = null;
  function soltar(ev) {
    var dx = desde && desde.mueve ? ev.clientX - desde.x : 0; desde = null;
    if (ev.type === "pointerup" && Math.abs(dx) > 34) cambiar(ids[(ids.indexOf(actual) + (dx < 0 ? 1 : -1) + ids.length) % ids.length]);
  }
  if (window.PointerEvent) {
    escena.addEventListener("pointerdown", function (ev) { if (ev.isPrimary && !ev.button) desde = { x: ev.clientX, y: ev.clientY, mueve: false }; });
    escena.addEventListener("pointermove", function (ev) {
      if (!desde || desde.mueve || !ev.isPrimary) return;
      var dx = Math.abs(ev.clientX - desde.x);
      if (dx < 9 || dx < Math.abs(ev.clientY - desde.y)) return;
      desde.mueve = true;
      try { escena.setPointerCapture(ev.pointerId); } catch (e) { /* el navegador ya la soltó */ }
    });
    escena.addEventListener("pointerup", soltar); escena.addEventListener("pointercancel", soltar);
  }
})();

/* Ficha, de la mitad para abajo (17/12): el reloj del partido, la banda que se prende con el número y las preguntas que se abren suave.
   Sin este archivo se ve todo igual: solo queda quieto. */
(function () {
  "use strict";
  var quieto = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- El partido de siempre: el reloj corre desde la jugada anterior ---------- */
  var jugadas = [].slice.call(document.querySelectorAll(".lk-jugada"));
  if (jugadas.length && !quieto && "IntersectionObserver" in window) {
    var minutos = jugadas.map(function (j) { return Number(j.querySelector("[data-lk-reloj]").textContent); });
    var correr = function (i) {
      var num = jugadas[i].querySelector("[data-lk-reloj]"), de = i ? minutos[i - 1] : 0, a = minutos[i], arranque = null;
      var espera = window.matchMedia("(min-width: 900px)").matches ? i * 450 + 120 : 160, dura = 220 + (a - de) * 110;      // en la compu, una jugada detrás de la otra
      num.textContent = de;
      var paso = function (t) {
        if (arranque === null) arranque = t;
        var p = Math.min(1, Math.max(0, (t - arranque - espera) / dura));
        num.textContent = Math.round(de + (a - de) * p);
        if (p < 1) window.requestAnimationFrame(paso);
      };
      window.requestAnimationFrame(paso);
    };
    var mira = new IntersectionObserver(function (vistas) {
      vistas.forEach(function (v) { if (v.isIntersecting) { mira.unobserve(v.target); correr(jugadas.indexOf(v.target)); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    jugadas.forEach(function (j) { mira.observe(j); });
  }

  /* ---------- Guía de talles: la tienda escribe el resultado (10-tienda.js) y acá se prende la banda que va ---------- */
  var talles = document.getElementById("talles"), numeros = document.getElementById("lk-numeros"), resultado = document.getElementById("lk-resultado");
  if (talles && numeros && resultado) {
    numeros.addEventListener("click", function (ev) {
      if (!ev.target.closest("button")) return;
      var talle = resultado.querySelector("b").textContent.toLowerCase(), texto = resultado.querySelector("p");
      talles.setAttribute("data-lk-talle", talle === "chico" || talle === "grande" ? talle : "");
      texto.textContent = texto.textContent.replace("la banda chico", "la banda chica");
    });
  }

  /* ---------- Preguntas: se abren y se cierran con la altura, en vez de saltar ---------- */
  if (!quieto && window.Element && Element.prototype.animate) {
    [].forEach.call(document.querySelectorAll(".lk-duda"), function (duda) {
      var boton = duda.querySelector("summary"), caja = duda.querySelector("div"), anda = null;
      boton.addEventListener("click", function (ev) {
        ev.preventDefault();
        var cierra = duda.open && !duda.classList.contains("lk-cierra"), de = duda.open ? caja.offsetHeight : 0;
        if (anda) anda.cancel();
        duda.open = true;
        duda.classList.toggle("lk-cierra", cierra);
        anda = caja.animate([{ height: de + "px", opacity: cierra ? 1 : .2 }, { height: (cierra ? 0 : caja.scrollHeight) + "px", opacity: cierra ? .2 : 1 }], { duration: cierra ? 240 : 340, easing: "cubic-bezier(.2, .7, .2, 1)" });
        anda.onfinish = function () { anda = null; if (cierra) { duda.open = false; duda.classList.remove("lk-cierra"); } };
      });
    });
  }
})();

/* Unión de las partes (17/12): en el celu, el globo de WhatsApp se esconde mientras está encima de un botón (o del nombre de un color) y vuelve enseguida */
(function () {
  var globo = document.querySelector(".btn-whatsapp"), raiz = document.documentElement, pedido = null;
  if (!globo || !window.requestAnimationFrame) return;
  var botones = [].slice.call(document.querySelectorAll(".lk .lk-btn, .lk .lk-como-pausa, .lk .lk-juego-fotos span, .lk .lk-ficha"));
  function mirar() {
    pedido = null;
    var r = globo.getBoundingClientRect(), tapa = window.innerWidth < 768 && botones.some(function (b) {
      var q = b.getBoundingClientRect();
      return q.width > 0 && q.right > r.left - 6 && q.left < r.right + 6 && q.bottom > r.top - 6 && q.top < r.bottom + 6;
    });
    raiz.classList.toggle("lk-wa-tapa", tapa);
  }
  function pedir() { if (!pedido) pedido = window.requestAnimationFrame(mirar); }
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  window.addEventListener("load", pedir);
  pedir();
})();
