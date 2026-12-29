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
  ctx.moveTo(0, 38);
  ctx.lineTo(0, 10);
  ctx.quadraticCurveTo(0, 0, 10, 0);
  ctx.lineTo(38, 0);
  ctx.stroke();

  ctx.fillStyle = '#F7E29C';
  ctx.beginPath();
  ctx.arc(9, 9, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

async function drawTokenCanvas(booking) {
  const canvas = document.createElement('canvas');
  canvas.width = 540;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');

  // Royal Navy-Black gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 820);
  bgGrad.addColorStop(0, '#081A33');
  bgGrad.addColorStop(0.5, '#051021');
  bgGrad.addColorStop(1, '#040A15');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 540, 820);

  // Subtle golden glow behind logo
  const glow = ctx.createRadialGradient(270, 165, 10, 270, 165, 200);
  glow.addColorStop(0, 'rgba(212, 175, 55, 0.16)');
  glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 540, 380);

  // Double gold border frame
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, 12, 12, 516, 796, 24);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 20, 20, 500, 780, 18);
  ctx.stroke();

  // Four ornamental corners
  drawCornerFlourish(ctx, 28, 28, 1, 1);
  drawCornerFlourish(ctx, 512, 28, -1, 1);
  drawCornerFlourish(ctx, 28, 792, 1, -1);
  drawCornerFlourish(ctx, 512, 792, -1, -1);

  ctx.textAlign = 'center';
  const goldTextGrad = ctx.createLinearGradient(160, 42, 380, 90);
  goldTextGrad.addColorStop(0, '#FFF1B8');
  goldTextGrad.addColorStop(0.5, '#D4AF37');
  goldTextGrad.addColorStop(1, '#B0821E');

  ctx.fillStyle = '#F7E29C';
  ctx.font = 'bold 18px Inter, Arial, sans-serif';
  ctx.fillText('👑', 270, 54);

  ctx.fillStyle = goldTextGrad;
  ctx.font = '900 26px Inter, Arial, sans-serif';
  ctx.fillText('★  VIP TOKEN  ★', 270, 84);

  // Official circular PK Hair Salon logo + golden laurel arcs
  ctx.strokeStyle = 'rgba(212,175,55,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(270, 146, 56, Math.PI * 0.72, Math.PI * 1.28);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(270, 146, 56, -Math.PI * 0.28, Math.PI * 0.28);
  ctx.stroke();

  const logoImg = await loadImage(royalLogo);
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(270, 146, 44, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, 226, 102, 88, 88);
    ctx.restore();

    ctx.strokeStyle = '#F7E29C';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(270, 146, 45, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = goldTextGrad;
  ctx.font = '900 22px Inter, Arial, sans-serif';
  ctx.fillText('PK HAIR SALON', 270, 218);

  ctx.fillStyle = '#F5E6B3';
  ctx.font = '600 11px Inter, Arial, sans-serif';
  ctx.fillText('ROYAL LUXURY  •  TURPURA, BASTAR', 270, 236);

  // Ornate TOKEN # Plaque
  ctx.fillStyle = 'rgba(10, 31, 62, 0.92)';
  drawRoundedRect(ctx, 74, 252, 392, 78, 14);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = goldTextGrad;
  ctx.font = '900 38px Inter, Arial, sans-serif';
  ctx.fillText(`TOKEN #${booking.tokenNumber}`, 270, 296);

  ctx.fillStyle = '#F5E6B3';
  ctx.font = 'bold 13px Inter, Arial, sans-serif';
  ctx.fillText(`—  ${String(booking.status || 'Confirmed').toUpperCase()}  —`, 270, 320);

  // Compact Details Box
  ctx.fillStyle = 'rgba(5, 18, 37, 0.85)';
  drawRoundedRect(ctx, 40, 346, 460, 272, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const durationLabel =
    Number(booking.duration) === 60
      ? '1 hr (60 min)'
      : `${booking.duration || 40} min`;

  const rows = [
    ['Booking ID:', booking.id],
    ['Date:', formatFullDate(booking.date)],
    ['Time Slot:', `${booking.time} (${durationLabel})`],
    ['Customer:', booking.customerName],
    ['Phone:', booking.customerPhone],
    ['Service:', booking.serviceName],
    ['Barber:', booking.staffName],
  ];

  let y = 378;
  rows.forEach(([label, val], idx) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 14px Inter, Arial, sans-serif';
    ctx.fillText(label, 58, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px Inter, Arial, sans-serif';
    ctx.fillText(String(val), 482, y);

    if (idx < rows.length - 1) {
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(58, y + 12);
      ctx.lineTo(482, y + 12);
      ctx.stroke();
    }

    y += 37;
  });

  // Large Bold Total Amount Heading Box (No QR)
  ctx.fillStyle = '#071933';
  drawRoundedRect(ctx, 40, 634, 460, 108, 16);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF37';
  ctx.font = 'bold 13px Inter, Arial, sans-serif';
  ctx.fillText('TOTAL AMOUNT', 270, 662);

  ctx.fillStyle = goldTextGrad;
  ctx.font = '900 44px Inter, Arial, sans-serif';
  ctx.fillText(`₹${booking.price}`, 270, 710);

  if (booking.advancePaid) {
    ctx.fillStyle = '#6EE7B7';
    ctx.font = 'bold 12px Inter, Arial, sans-serif';
    ctx.fillText(
      `Advance Paid: ₹${booking.advancePaid}  •  Baaki Salon Me: ₹${booking.remainingAmount ?? Math.max(0, booking.price - booking.advancePaid)}`,
      270,
      732
    );
  }

  // Footer with Admin Contact 7974575860
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5E6B3';
  ctx.font = 'bold 13px Inter, Arial, sans-serif';
  ctx.fillText('Contact: 7974575860  •  Near Ram Mandir, Turpura, Bastar', 270, 768);

  ctx.fillStyle = '#94A3B8';
  ctx.font = 'italic 12px Inter, Arial, sans-serif';
  ctx.fillText('Kripya time se 5 minute pehle aayein. Dhanyavaad!', 270, 790);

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
 * Generates and downloads a compact Royal VIP Gold & Navy PNG Token Card.
 */
export async function downloadTokenPng(booking) {
  if (!booking) return { ok: false };
  const filename = `PK-Hair-Salon-VIP-Token-${booking.tokenNumber}.png`;
  const canvas = await drawTokenCanvas(booking);
  const blob = await canvasToPngBlob(canvas);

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

export async function saveTokenToGallery(booking) {
  return downloadTokenPng(booking);
}
