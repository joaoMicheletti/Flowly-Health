import { jsPDF } from 'jspdf';

interface WrappedTextOptions {
  lineHeight?: number;
  bottomLimit?: number;
  pageStartY?: number;
}

export function drawWrappedText(
  pdf: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  options: WrappedTextOptions = {},
): number {
  const {
    lineHeight = 6,
    bottomLimit = 270,
    pageStartY = 25,
  } = options;

  const lines = pdf.splitTextToSize(text, maxWidth) as string[];

  lines.forEach((line) => {
    if (y > bottomLimit) {
      pdf.addPage();
      y = pageStartY;
    }

    pdf.text(line, x, y);
    y += lineHeight;
  });

  return y;
}