/* ==========================================================
   PORTFÓLIO E MATERIAIS – fácil de actualizar
   ----------------------------------------------------------
   Para usar uma foto real:
   1) copie a foto para a pasta  assets/img/portfolio/  (ou materiais/)
   2) preencha  img: "assets/img/portfolio/nome-da-foto.jpg"
   Sem "img", aparece uma textura de pedra com a etiqueta "Foto real em breve".
   ========================================================== */
window.PORTFOLIO = [
  { titulo:"Bancada de cozinha",        cat:"Cozinhas",          material:"Granito",  local:"Luanda", img:"", textura:"granito-negro" },
  { titulo:"Ilha de cozinha",           cat:"Cozinhas",          material:"Mármore",  local:"Luanda", img:"", textura:"marmore-preto" },
  { titulo:"Bancada de casa de banho",  cat:"Casas de banho",    material:"Mármore",  local:"Luanda", img:"", textura:"marmore-branco" },
  { titulo:"Escada em mármore",         cat:"Escadas",           material:"Mármore",  local:"Luanda", img:"", textura:"marmore-preto" },
  { titulo:"Degraus e patamares",       cat:"Escadas",           material:"Granito",  local:"Luanda", img:"", textura:"granito" },
  { titulo:"Revestimento de parede",    cat:"Revestimentos",     material:"Pedra natural", local:"Luanda", img:"", textura:"marmore-bege" },
  { titulo:"Balcão personalizado",      cat:"Tampos e balcões",  material:"Mármore",  local:"Luanda", img:"", textura:"marmore-branco" },
  { titulo:"Soleiras e peitoris",       cat:"Soleiras e peitoris", material:"Granito", local:"Luanda", img:"", textura:"granito" }
];

window.MATERIAIS = [
  { nome:"Mármore branco veiado",     tipo:"Mármores", desc:"Fundo claro com veios subtis. Elegância clássica.", uso:"Bancadas, revestimentos, pavimentos", textura:"marmore-branco" },
  { nome:"Mármore negro com veios",   tipo:"Mármores", desc:"Fundo escuro com veios dourados. Impacto e sofisticação.", uso:"Ilhas, balcões, escadas", textura:"marmore-preto" },
  { nome:"Mármore bege",              tipo:"Mármores", desc:"Tons quentes e naturais para ambientes acolhedores.", uso:"Casas de banho, paredes, pavimentos", textura:"marmore-bege" },
  { nome:"Granito negro",             tipo:"Granitos", desc:"Muito resistente, ideal para uso intensivo.", uso:"Bancadas de cozinha, soleiras, exteriores", textura:"granito-negro" },
  { nome:"Granito claro / pimentado", tipo:"Granitos", desc:"Textura granulada, grande durabilidade.", uso:"Degraus, peitoris, áreas exteriores", textura:"granito" },
  { nome:"Outras pedras naturais",    tipo:"Pedras naturais", desc:"Consulte-nos sobre outras pedras e acabamentos disponíveis.", uso:"Revestimentos decorativos e projectos especiais", textura:"marmore-bege" }
];
