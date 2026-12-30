const DPI = 300;

// A landscape photo placed in a tall (portrait) photo box is turned sideways to fill it.
// 'cover' = fills the box fully (may trim a little); 'contain' = whole photo, may leave bars.
// true  = landscape photo turned sideways to fill the sheet (wide group photos)
// false = normal portrait print (photo stays upright, centre of the picture fills the sheet)
const ROTATE_LANDSCAPE = true;
const ROTATE_FIT = 'cover';
const ROTATE_DEG = 90; // use -90 to turn the other way

function mmToPx(mm) {
  return Math.round((mm / 25.4) * DPI);
}
function pxToMM(px) {
  return (px / DPI) * 25.4;
}

function renderComposition(canvas, photoImage, templateImage, config) {
  const { paper, layout, template } = config;

  const paperWpx = mmToPx(paper.widthMM);
  const paperHpx = mmToPx(paper.heightMM);
  canvas.width = paperWpx;
  canvas.height = paperHpx;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, paperWpx, paperHpx);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, paperWpx, paperHpx);

  const boxX = mmToPx(layout.xMM);
  const boxY = mmToPx(layout.yMM);
  const boxW = mmToPx(layout.photoWidthMM);
  const boxH = mmToPx(layout.photoHeightMM);

  const drawPhoto = () => {
    if (!photoImage) return;
    const iw = photoImage.naturalWidth || photoImage.width;
    const ih = photoImage.naturalHeight || photoImage.height;
    if (paper.orientation === 'landscape' && iw > ih && boxH > boxW * 1.2) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(boxX, boxY, boxW, boxH);
      ctx.clip();
      ctx.translate(boxX + boxW / 2, boxY + boxH / 2);
      ctx.rotate((ROTATE_DEG * Math.PI) / 180);
      drawImageFit(ctx, photoImage, -boxH / 2, -boxW / 2, boxH, boxW, ROTATE_FIT);
      ctx.restore();
    } else {
      drawImageFit(ctx, photoImage, boxX, boxY, boxW, boxH, 'cover');
    }
  };
  const drawTemplate = () => {
    if (!templateImage) return;
    ctx.save();
    ctx.globalAlpha = (template.opacity ?? 100) / 100;
    drawImageFit(ctx, templateImage, 0, 0, paperWpx, paperHpx, template.fit || 'contain');
    ctx.restore();
  };

  if (template.layer === 'back') {
    drawTemplate();
    drawPhoto();
  } else {
    drawPhoto();
    drawTemplate();
  }

  return canvas;
}

function drawImageFit(ctx, img, x, y, w, h, fit) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  if (fit === 'stretch') {
    ctx.drawImage(img, x, y, w, h);
    return;
  }

  const boxRatio = w / h;
  const imgRatio = iw / ih;
  let drawW, drawH, drawX, drawY;

  if (fit === 'contain') {
    if (imgRatio > boxRatio) { drawW = w; drawH = w / imgRatio; }
    else { drawH = h; drawW = h * imgRatio; }
    drawX = x + (w - drawW) / 2;
    drawY = y + (h - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    return;
  }

  if (imgRatio > boxRatio) { drawH = h; drawW = h * imgRatio; }
  else { drawW = w; drawH = w / imgRatio; }
  drawX = x - (drawW - w) / 2;
  drawY = y - (drawH - h) / 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

if (typeof module !== 'undefined') {
  module.exports = { renderComposition, mmToPx, pxToMM, DPI };
}
