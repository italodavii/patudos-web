// Upload de imagem (unsigned) para o Cloudinary.
// Requer:
//   VITE_CLOUDINARY_CLOUD_NAME      -> nome da conta
//   VITE_CLOUDINARY_UPLOAD_PRESET   -> preset unsigned configurado no painel
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

// Insere q_auto,f_auto na URL de entrega para que o Cloudinary
// otimize qualidade e formato automaticamente — economiza banda
// quando o catálogo migrar para a Oracle Cloud.
const withAutoDelivery = (secureUrl) =>
  secureUrl.replace("/upload/", "/upload/q_auto,f_auto/");

export const uploadImage = async (file) => {
  if (!file) throw new Error("Arquivo de imagem ausente");
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error("Configuração do Cloudinary ausente (.env)");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  // Obs: `eager` não é permitido em upload unsigned por padrão.
  // A otimização (q_auto/f_auto) é aplicada na URL de entrega via withAutoDelivery().

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const response = await fetch(endpoint, { method: "POST", body: formData });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Falha no upload da imagem: ${detail}`);
  }
  return withAutoDelivery(data.secure_url);
};
