
import { jsPDF } from 'jspdf';
import { drawWrappedText } from '@/utils/pdf-layout';

interface Clinic {
  name: string;
  email?: string | null;
  phone?: string | null;
  cnpj?: string | null;
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  logoUrl?: string | null;
}

interface AttendanceDeclaration {
  id: string;
  attendanceStartAt: string;
  attendanceEndAt: string;
  issuedAt: string;
  patient: {
    name: string;
  };
  user: {
    name: string;
    crm: string | null;
    crmUf: string | null;
  };
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pt-BR');
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatCnpj(value?: string | null) {
  if (!value) return '';

  const digits = value.replace(/\D/g, '');

  if (digits.length !== 14) return value;

  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    '$1.$2.$3/$4-$5',
  );
}

function formatPhone(value?: string | null) {
  if (!value) return '';

  const digits = value.replace(/\D/g, '');

  if (digits.length === 11) {
    return digits.replace(
      /^(\d{2})(\d{5})(\d{4})$/,
      '($1) $2-$3',
    );
  }

  if (digits.length === 10) {
    return digits.replace(
      /^(\d{2})(\d{4})(\d{4})$/,
      '($1) $2-$3',
    );
  }

  return value;
}

async function loadLogo(url?: string | null): Promise<string | null> {
  if (!url) return null;

  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'Anonymous';

    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        const context = canvas.getContext('2d');

        if (!context) {
          resolve(null);
          return;
        }

        context.drawImage(image, 0, 0);

        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };

    image.onerror = () => resolve(null);
    image.src = url;
  });
}

export async function generateAttendanceDeclarationPdf(
  clinic: Clinic,
  declaration: AttendanceDeclaration,
) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  const logo = await loadLogo(clinic.logoUrl);

  // Cabeçalho
  if (logo) {
    pdf.addImage(logo, 'PNG', margin, 15, 25, 25);
  }

  const headerX = logo ? margin + 32 : margin;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.text(clinic.name || 'Clínica', headerX, 22);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);

  const clinicDetails = [
    clinic.cnpj ? `CNPJ: ${formatCnpj(clinic.cnpj)}` : '',
    clinic.phone ? `Telefone: ${formatPhone(clinic.phone)}` : '',
    clinic.email || '',
  ].filter(Boolean);

  let headerY = 29;

  clinicDetails.forEach((detail) => {
    pdf.text(detail, headerX, headerY);
    headerY += 5;
  });

  const address = [
    clinic.street,
    clinic.number,
    clinic.complement,
    clinic.neighborhood,
    clinic.city,
    clinic.state,
  ]
    .filter(Boolean)
    .join(', ');

  if (address) {
    const lines = pdf.splitTextToSize(address, contentWidth);
    pdf.text(lines, margin, 48);
  }

  pdf.setDrawColor(180, 190, 205);
  pdf.line(margin, 58, pageWidth - margin, 58);

  // Título
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(15);
  pdf.text(
    'DECLARAÇÃO DE COMPARECIMENTO',
    pageWidth / 2,
    78,
    { align: 'center' },
  );

  // Corpo
  // Corpo
pdf.setFont('helvetica', 'normal');
pdf.setFontSize(12);

const startDate = formatDate(declaration.attendanceStartAt);
const endDate = formatDate(declaration.attendanceEndAt);
const startTime = formatTime(declaration.attendanceStartAt);
const endTime = formatTime(declaration.attendanceEndAt);

const statement =
  `Declaramos, para os devidos fins, que ${declaration.patient.name} ` +
  `compareceu a esta unidade de saúde no dia ${startDate}, ` +
  `no período das ${startTime} às ${endTime}.`;

let currentY = drawWrappedText(
  pdf,
  statement,
  margin,
  105,
  contentWidth,
  {
    lineHeight: 7,
    bottomLimit: 190,
    pageStartY: 30,
  },
);

// Período adicional, caso atravesse a meia-noite
if (startDate !== endDate) {
  const periodText =
    `O comparecimento foi encerrado em ${endDate}, às ${endTime}.`;

  currentY = drawWrappedText(
    pdf,
    periodText,
    margin,
    currentY + 10,
    contentWidth,
    {
      lineHeight: 7,
      bottomLimit: 190,
      pageStartY: 30,
    },
  );
}

// Emissão
currentY = drawWrappedText(
  pdf,
  `Documento emitido em ${formatDate(declaration.issuedAt)}.`,
  margin,
  currentY + 12,
  contentWidth,
  {
    lineHeight: 7,
    bottomLimit: 190,
    pageStartY: 30,
  },
);

// Preparação da assinatura
if (currentY > 190) {
  pdf.addPage();
  currentY = 30;
}

  // Assinatura
  const signatureY = Math.max(currentY + 25, 220);

  pdf.setDrawColor(80, 80, 80);
  pdf.line(55, signatureY, pageWidth - 55, signatureY);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);

  pdf.text(
    declaration.user.name,
    pageWidth / 2,
    signatureY + 7,
    { align: 'center' },
  );

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);

  const professionalId = declaration.user.crm
    ? `CRM ${declaration.user.crm}${declaration.user.crmUf ? `/${declaration.user.crmUf}` : ''}`
    : 'Profissional responsável';

  pdf.text(
    professionalId,
    pageWidth / 2,
    signatureY + 13,
    { align: 'center' },
  );

  // Rodapé
  pdf.setFontSize(8);
  pdf.setTextColor(120, 120, 120);

  pdf.text(
    `Documento: ${declaration.id}`,
    margin,
    285,
  );

  pdf.save(
    `declaracao-comparecimento-${declaration.id}.pdf`,
  );
}
