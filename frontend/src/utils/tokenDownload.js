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

async function drawTokenCanvas(booking, customTokenQr = null, skipExternalQrImage = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 620;
  canvas.height = 1040;
  const ctx = canvas.getContext('2d');

  // Deep Black card background
  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, 620, 1040);

  // Royal Navy top gradient
  const headerGrad = ctx.createLinearGradient(0, 0, 0, 290);
  headerGrad.addColorStop(0, '#07152E');
  headerGrad.addColorStop(1, '#050505');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, 620, 290);

  // Gold outer border
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, 10, 10, 600, 1020, 28);
  ctx.stroke();

  // Official circular PK Hair Salon logo
  const logoImg = await loadImage(royalLogo);
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(310, 86, 56, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, 254, 30, 112, 112);
    ctx.restore();

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(310, 86, 57, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF37';
  ctx.font = 'bold 26px Inter, Arial, sans-serif';
  ctx.fillText('PK HAIR SALON', 310, 178);

  ctx.fillStyle = '#F5E6B3';
  ctx.font = '600 13px Inter, Arial, sans-serif';
  ctx.fillText('ROYAL LUXURY  •  TURPURA, BASTAR', 310, 202);

  // Token pill + Time + Date
  ctx.fillStyle = '#F7E29C';
  ctx.font = 'bold 28px Inter, Arial, sans-serif';
  ctx.fillText(`TOKEN #${booking.tokenNumber}  •  ${String(booking.status || 'Confirmed').toUpperCase()}`, 310, 254);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 54px Inter, Arial, sans-serif';
  ctx.fillText(booking.time, 310, 326);

  ctx.fillStyle = '#F5E6B3';
  ctx.font = '600 17px Inter, Arial, sans-serif';
  ctx.fillText(formatFullDate(booking.date), 310, 360);

  // Gold dashed divider
  ctx.save();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(36, 392);
  ctx.lineTo(584, 392);
  ctx.stroke();
  ctx.restore();

  // Detail rows
  const rows = [
    ['Booking ID', booking.id],
    ['Customer', booking.customerName],
    ['Phone', booking.customerPhone],
    ['Service', booking.serviceName],
    ['Duration', `${booking.duration || 30} min`],
    ['Barber / Staff', booking.staffName],
  ];

  let y = 442;
  rows.forEach(([label, val]) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 18px Inter, Arial, sans-serif';
    ctx.fillText(label, 46, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 19px Inter, Arial, sans-serif';
    ctx.fillText(String(val), 574, y);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(46, y + 18);
    ctx.lineTo(574, y + 18);
    ctx.stroke();

    y += 50;
  });

  // Royal Navy & Gold Total + QR box
  ctx.fillStyle = '#07152E';
  drawRoundedRect(ctx, 42, 760, 536, 150, 20);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#D4AF37';
  ctx.font = 'bold 14px Inter, Arial, sans-serif';
  ctx.fillText('TOTAL AMOUNT', 66, 804);

  ctx.fillStyle = '#F7E29C';
  ctx.font = 'bold 42px Inter, Arial, sans-serif';
  ctx.fillText(`₹${booking.price}`, 66, 856);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 14px Inter, Arial, sans-serif';
  ctx.fillText(
    customTokenQr?.mode !== 'auto' && customTokenQr?.label
      ? customTokenQr.label
      : 'Scan QR at salon desk',
    66,
    888
  );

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
        width: 120,
        margin: 1,
        color: { dark: '#050505', light: '#FFFDF5' },
      });
    }
    const qrImg = await loadImage(qrDataUrl);
    if (qrImg) {
      ctx.fillStyle = '#FFFDF5';
      drawRoundedRect(ctx, 444, 776, 118, 118, 12);
      ctx.fill();
      ctx.save();
      drawRoundedRect(ctx, 449, 781, 108, 108, 8);
      ctx.clip();
      const zoom = Number(customTokenQr?.zoom || 1);
      const ox = (Number(customTokenQr?.offsetX || 0) / 100) * 108;
      const oy = (Number(customTokenQr?.offsetY || 0) / 100) * 108;
      const dw = 108 * zoom;
      const dh = 108 * zoom;
      const dx = 449 + (108 - dw) / 2 + ox;
      const dy = 781 + (108 - dh) / 2 + oy;
      ctx.drawImage(qrImg, dx, dy, dw, dh);
      ctx.restore();
    }
  } catch {
    // ignore QR errors
  }

  // Footer contact
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5E6B3';
  ctx.font = '600 15px Inter, Arial, sans-serif';
  ctx.fillText('Contact: 9238790128  •  Near Ram Mandir, Turpura, Bastar', 310, 956);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 14px Inter, Arial, sans-serif';
  ctx.fillText('Kripya time se 5 minute pehle aayein. Dhanyavaad!', 310, 988);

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
    // Fallback without external QR image in case of CORS tainting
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
 * Generates and downloads a Royal Black & Gold PNG Token Card reliably across Desktop, Android, iOS & PWA.
 */
export async function downloadTokenPng(booking, customTokenQr = null) {
  if (!booking) return { ok: false };
  const filename = `PK-Hair-Salon-Token-${booking.tokenNumber}.png`;
  const blob = await generateTokenPngBlob(booking, customTokenQr);

  // Use native file share sheet if download attribute is unsupported (e.g. iOS standalone PWA)
  const isIosStandalone =
    typeof window !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    window.navigator.standalone;

  if (isIosStandalone && typeof File !== 'undefined' && navigator.canShare) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `PK Hair Salon Token #${booking.tokenNumber}`,
        text: `Token #${booking.tokenNumber} • ${booking.date} at ${booking.time}`,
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
  const filename = `PK-Hair-Salon-Token-${booking.tokenNumber}.png`;
  const blob = await generateTokenPngBlob(booking, customTokenQr);

  if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `PK Hair Salon Token #${booking.tokenNumber}`,
          text: `PK Hair Salon • Token #${booking.tokenNumber} (${booking.date} at ${booking.time})`,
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
