import QRCode from 'qrcode';
import royalLogo from '../assets/pk-royal-logo.jpg';

function formatFullDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCornerFlourish(ctx, x, y, sx, sy) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.lineTo(0, 12);
  ctx.quadraticCurveTo(0, 0, 12, 0);
  ctx.lineTo(44, 0);
  ctx.stroke();

  ctx.fillStyle = '#F7E29C';
  ctx.beginPath();
  ctx.arc(10, 10, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(212,175,55,0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, 26);
  ctx.quadraticCurveTo(16, 16, 26, 16);
  ctx.stroke();
  ctx.restore();
}

async function drawTokenCanvas(booking, customTokenQr = null, skipExternalQrImage = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 540;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(540 / 640, 920 / 1120);

  // Royal Navy-Black gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1120);
  bgGrad.addColorStop(0, '#081A33');
  bgGrad.addColorStop(0.5, '#051021');
  bgGrad.addColorStop(1, '#040A15');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 640, 1120);

  // Subtle golden glow behind logo
  const glow = ctx.createRadialGradient(320, 220, 10, 320, 220, 260);
  glow.addColorStop(0, 'rgba(212, 175, 55, 0.18)');
  glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 640, 520);

  // Double gold border frame
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 14, 14, 612, 1092, 28);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 24, 24, 592, 1072, 22);
  ctx.stroke();

  // Four ornamental corners
  drawCornerFlourish(ctx, 32, 32, 1, 1);
  drawCornerFlourish(ctx, 608, 32, -1, 1);
  drawCornerFlourish(ctx, 32, 1088, 1, -1);
  drawCornerFlourish(ctx, 608, 1088, -1, -1);

  // Top Crown + ★ VIP TOKEN ★
  ctx.textAlign = 'center';
  const goldTextGrad = ctx.createLinearGradient(200, 54, 440, 110);
  goldTextGrad.addColorStop(0, '#FFF1B8');
  goldTextGrad.addColorStop(0.5, '#D4AF37');
  goldTextGrad.addColorStop(1, '#B0821E');

  ctx.fillStyle = '#F7E29C';
  ctx.font = 'bold 20px Inter, Arial, sans-serif';
  ctx.fillText('👑', 320, 68);

  ctx.fillStyle = goldTextGrad;
  ctx.font = '900 34px Inter, Arial, sans-serif';
  ctx.fillText('★  VIP TOKEN  ★', 320, 108);

  // Ornamental line under VIP TOKEN
  ctx.strokeStyle = 'rgba(212,175,55,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(190, 124);
  ctx.lineTo(450, 124);
  ctx.stroke();

  // Official circular PK Hair Salon logo + golden laurel arcs
  ctx.strokeStyle = 'rgba(212,175,55,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(320, 206, 74, Math.PI * 0.72, Math.PI * 1.28);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(320, 206, 74, -Math.PI * 0.28, Math.PI * 0.28);
  ctx.stroke();

  const logoImg = await loadImage(royalLogo);
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(320, 206, 58, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, 262, 148, 116, 116);
    ctx.restore();

    ctx.strokeStyle = '#F7E29C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(320, 206, 59, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = goldTextGrad;
  ctx.font = '900 28px Inter, Arial, sans-serif';
  ctx.fillText('PK HAIR SALON', 320, 298);

  ctx.fillStyle = '#F5E6B3';
  ctx.font = '600 13px Inter, Arial, sans-serif';
  ctx.fillText('ROYAL LUXURY  •  TURPURA, BASTAR', 320, 322);

  // Ornate TOKEN # Plaque
  ctx.fillStyle = 'rgba(10, 31, 62, 0.92)';
  drawRoundedRect(ctx, 88, 344, 464, 102, 18);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = goldTextGrad;
  ctx.font = '900 48px Inter, Arial, sans-serif';
  ctx.fillText(`TOKEN #${booking.tokenNumber}`, 320, 400);

  ctx.fillStyle = '#F5E6B3';
  ctx.font = 'bold 17px Inter, Arial, sans-serif';
  ctx.fillText(`—  ${String(booking.status || 'Confirmed').toUpperCase()}  —`, 320, 430);

  // Ornate Details Box
  ctx.fillStyle = 'rgba(5, 18, 37, 0.85)';
  drawRoundedRect(ctx, 48, 468, 544, 344, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const rows = [
    ['Booking ID:', booking.id],
    ['Date:', formatFullDate(booking.date)],
    ['Time Slot:', `${booking.time} (${booking.duration || 30} min)`],
    ['Customer Name:', booking.customerName],
    ['Phone:', booking.customerPhone],
    ['Service:', booking.serviceName],
    ['Barber / Staff:', booking.staffName],
  ];

  let y = 508;
  rows.forEach(([label, val], idx) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 17px Inter, Arial, sans-serif';
    ctx.fillText(label, 72, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Inter, Arial, sans-serif';
    ctx.fillText(String(val), 568, y);

    if (idx < rows.length - 1) {
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(72, y + 16);
      ctx.lineTo(568, y + 16);
      ctx.stroke();
    }

    y += 46;
  });

  // Total Amount + QR Box
  ctx.fillStyle = '#071933';
  drawRoundedRect(ctx, 48, 834, 544, 154, 18);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#D4AF37';
  ctx.font = 'bold 14px Inter, Arial, sans-serif';
  ctx.fillText('TOTAL AMOUNT', 74, 874);

  ctx.fillStyle = goldTextGrad;
  ctx.font = '900 46px Inter, Arial, sans-serif';
  ctx.fillText(`₹${booking.price}`, 74, 928);

  const caption =
    customTokenQr?.mode !== 'auto' && customTokenQr?.label
      ? customTokenQr.label
      : customTokenQr?.mode === 'upi' && customTokenQr?.upiId
      ? `Scan & Pay • UPI: ${customTokenQr.upiId}`
      : 'Scan & Verify at Salon Desk';

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '500 14px Inter, Arial, sans-serif';
  ctx.fillText(caption, 74, 962);

  // QR Code
  try {
    let qrDataUrl = '';
    if (!skipExternalQrImage && customTokenQr?.mode === 'image' && customTokenQr.imageUrl) {
      qrDataUrl = customTokenQr.imageUrl;
    } else {
      const payload =
        customTokenQr?.mode === 'upi' && customTokenQr.upiId
          ? `upi://pay?pa=${encodeURIComponent(customTokenQr.upiId.trim())}&pn=${encodeURIComponent('PK HAIR SALON')}&am=${booking.price}&cu=INR&tn=${encodeURIComponent(`Token #${booking.tokenNumber}`)}`
          : `PK HAIR SALON | TOKEN #${booking.tokenNumber} | ID:${booking.id} | ${booking.customerName} | ${booking.serviceName} | ${booking.staffName} | ${booking.date} ${booking.time}`;
      qrDataUrl = await QRCode.toDataURL(payload, {
        width: 130,
        margin: 1,
        color: { dark: '#050505', light: '#FFFDF5' },
      });
    }
    const qrImg = await loadImage(qrDataUrl);
    if (qrImg) {
      ctx.fillStyle = '#FFFDF5';
      drawRoundedRect(ctx, 452, 850, 122, 122, 12);
      ctx.fill();
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      drawRoundedRect(ctx, 457, 855, 112, 112, 8);
      ctx.clip();
      const zoom = Number(customTokenQr?.zoom || 1);
      const ox = (Number(customTokenQr?.offsetX || 0) / 100) * 112;
      const oy = (Number(customTokenQr?.offsetY || 0) / 100) * 112;
      const dw = 112 * zoom;
      const dh = 112 * zoom;
      const dx = 457 + (112 - dw) / 2 + ox;
      const dy = 855 + (112 - dh) / 2 + oy;
      ctx.drawImage(qrImg, dx, dy, dw, dh);
      ctx.restore();
    }
  } catch {
    // ignore QR errors
  }

  // Footer contact
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5E6B3';
  ctx.font = 'bold 15px Inter, Arial, sans-serif';
  ctx.fillText('Contact: 9238790128  •  Near Ram Mandir, Turpura, Bastar', 320, 1028);

  ctx.fillStyle = '#94A3B8';
  ctx.font = 'italic 14px Inter, Arial, sans-serif';
  ctx.fillText('Kripya time se 5 minute pehle aayein. Dhanyavaad!', 320, 1058);

  ctx.restore();
  return canvas;
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas toBlob returned null'));
        },
        'image/png',
        1.0
      );
    } catch (err) {
      reject(err);
    }
  });
}

async function generateTokenPngBlob(booking, customTokenQr = null) {
  try {
    const canvas = await drawTokenCanvas(booking, customTokenQr, false);
    return await canvasToPngBlob(canvas);
  } catch {
    const safeCanvas = await drawTokenCanvas(booking, customTokenQr, true);
    return await canvasToPngBlob(safeCanvas);
  }
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  setTimeout(() => {
    if (link.parentNode) link.parentNode.removeChild(link);
    URL.revokeObjectURL(url);
  }, 4000);
}

/**
 * Generates and downloads a Royal VIP Gold & Navy PNG Token Card reliably across Desktop, Android, iOS & PWA.
 */
export async function downloadTokenPng(booking, customTokenQr = null) {
  if (!booking) return { ok: false };
  const filename = `PK-Hair-Salon-VIP-Token-${booking.tokenNumber}.png`;
  const blob = await generateTokenPngBlob(booking, customTokenQr);

  const isIosStandalone =
    typeof window !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    window.navigator.standalone;

  if (isIosStandalone && typeof File !== 'undefined' && navigator.canShare) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `PK Hair Salon VIP Token #${booking.tokenNumber}`,
        text: `VIP Token #${booking.tokenNumber} • ${booking.date} at ${booking.time}`,
      });
      return { ok: true, method: 'share' };
    }
  }

  triggerBlobDownload(blob, filename);
  return { ok: true, method: 'download' };
}

/**
 * Opens native mobile Share / Save to Gallery sheet (Android/iOS) or falls back to PNG download on desktop.
 */
export async function saveTokenToGallery(booking, customTokenQr = null) {
  if (!booking) return { ok: false };
  const filename = `PK-Hair-Salon-VIP-Token-${booking.tokenNumber}.png`;
  const blob = await generateTokenPngBlob(booking, customTokenQr);

  if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `PK Hair Salon VIP Token #${booking.tokenNumber}`,
          text: `PK Hair Salon • VIP Token #${booking.tokenNumber} (${booking.date} at ${booking.time})`,
        });
        return { ok: true, method: 'gallery-share' };
      }
    } catch (err) {
      if (err?.name === 'AbortError') return { ok: false, cancelled: true };
    }
  }

  triggerBlobDownload(blob, filename);
  return { ok: true, method: 'download' };
}
