export async function downloadQrCard(table: { id: string; name?: string }) {
  const svg = document.getElementById("smart-dine-qr-svg");
  if (!svg) return;
  const source = new XMLSerializer().serializeToString(svg);
  const svgUrl = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
  const image = new Image();

  image.onload = () => {
    const canvas = document.createElement("canvas");
    const size = 1200;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) { URL.revokeObjectURL(svgUrl); return; }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(image, 30, 30, size - 60, size - 60);
    URL.revokeObjectURL(svgUrl);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `Smart-Dine-${table.name || table.id}-QR.png`;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };
  image.src = svgUrl;
}
