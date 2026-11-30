export async function comprimirImagemParaUpload(file, maxLargura = 900, qualidade = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, maxLargura / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error('Falha ao comprimir imagem'));
            resolve(new File([blob], `${Date.now()}.jpg`, { type: 'image/jpeg' }));
          },
          'image/jpeg',
          qualidade
        );
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function enviarFotoEvidencia(supabaseClient, arquivo, pasta = 'os') {
  const comprimido = await comprimirImagemParaUpload(arquivo);
  const caminho = `${pasta}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`;
  const { error } = await supabaseClient.storage
    .from('evidencias-servicos')
    .upload(caminho, comprimido, { upsert: false, contentType: 'image/jpeg' });
  if (error) throw error;
  const { data } = supabaseClient.storage.from('evidencias-servicos').getPublicUrl(caminho);
  return data?.publicUrl || '';
}