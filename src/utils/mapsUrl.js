// Monta a URL de mapa para um endereço, escolhendo o app nativo conforme o dispositivo:
// Apple Maps em iPhone/iPad/Mac, Google Maps no restante (abre app ou web).
export const mapsUrl = (endereco) => {
  const q = encodeURIComponent((endereco || "").trim());
  const isApple = typeof navigator !== "undefined" && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  return isApple
    ? `https://maps.apple.com/?q=${q}`
    : `https://www.google.com/maps/search/?api=1&query=${q}`;
};

// Abre o mapa numa nova aba para o endereço informado.
export const abrirMapa = (endereco) => {
  if (!endereco) return;
  window.open(mapsUrl(endereco), "_blank", "noopener,noreferrer");
};
