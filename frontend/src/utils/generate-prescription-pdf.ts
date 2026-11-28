import { jsPDF } from 'jspdf';

interface Clinic {
  name: string;
  email?: string | null;
  phone?: string | null;
  cnpj?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  logoUrl?: string | null;
}

interface Prescription {
  id: string;
  issuedAt: string;
  notes?: string | null;
  items: {
    medicationName: string;
    presentation: string | null;
    concentration: string | null;
    dose: string;
    route: string;
    frequency: string;
    duration: string;
    quantity: string;
    instructions: string | null;
  }[];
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

export async function generatePrescriptionPdf(
  clinic: Clinic,
  prescription: Prescription,
) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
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
    const addressLines = pdf.splitTextToSize(address, contentWidth);
    pdf.text(addressLines, margin, 48);
  }

  pdf.setDrawColor(180, 190, 205);
  pdf.line(margin, 58, pageWidth - margin, 58);

  // Título
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);

  pdf.text('RECEITUÁRIO MÉDICO', pageWidth / 2, 72, {
    align: 'center',
  });

  // Dados do paciente
  let currentY = 88;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text('Paciente:', margin, currentY);

  pdf.setFont('helvetica', 'normal');
  pdf.text(prescription.patient.name, margin + 22, currentY);

  currentY += 8;

  pdf.setFont('helvetica', 'bold');
  pdf.text('Data de emissão:', margin, currentY);

  pdf.setFont('helvetica', 'normal');
  pdf.text(formatDate(prescription.issuedAt), margin + 35, currentY);

  currentY += 12;

  // Medicamentos
  prescription.items.forEach((item, index) => {
    const medicationLines = [
      `${index + 1}. ${item.medicationName}`,
      item.presentation ? `Apresentação: ${item.presentation}` : '',
      item.concentration ? `Concentração: ${item.concentration}` : '',
      `Dose: ${item.dose}`,
      `Via de administração: ${item.route}`,
      `Frequência: ${item.frequency}`,
      `Duração: ${item.duration}`,
      `Quantidade: ${item.quantity}`,
      item.instructions ? `Instruções: ${item.instructions}` : '',
    ].filter(Boolean);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);

    const blockLines: string[] = [];

    medicationLines.forEach((line, lineIndex) => {
      const wrapped = pdf.splitTextToSize(
        line,
        contentWidth - (lineIndex === 0 ? 0 : 5),
      );

      blockLines.push(...wrapped);
    });

    const blockHeight = blockLines.length * 5 + 10;

    if (currentY + blockHeight > pageHeight - 45) {
      pdf.addPage();
      currentY = 25;
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);

    pdf.text(blockLines[0], margin, currentY);
    currentY += 7;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);

    const details = blockLines.slice(1);

    details.forEach((line) => {
      pdf.text(line, margin + 5, currentY);
      currentY += 5;
    });

    currentY += 7;

    if (index < prescription.items.length - 1) {
      pdf.setDrawColor(220, 225, 230);
      pdf.line(margin, currentY - 3, pageWidth - margin, currentY - 3);
    }
  });

  // Observações gerais
  if (prescription.notes) {
    const noteLines = pdf.splitTextToSize(
      `Observações: ${prescription.notes}`,
      contentWidth,
    );

    const noteHeight = noteLines.length * 5 + 10;

    if (currentY + noteHeight > pageHeight - 45) {
      pdf.addPage();
      currentY = 25;
    }

    currentY += 5;

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text('Observações gerais:', margin, currentY);

    currentY += 6;

    pdf.setFont('helvetica', 'normal');
    pdf.text(noteLines, margin, currentY);

    currentY += noteLines.length * 5 + 10;
  }

  // Assinatura do profissional
  if (currentY > pageHeight - 40) {
    pdf.addPage();
    currentY = 25;
  }

  const signatureY = Math.max(currentY + 15, pageHeight - 40);

  pdf.setDrawColor(80, 80, 80);
  pdf.line(55, signatureY, pageWidth - 55, signatureY);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);

  pdf.text(
    prescription.user.name,
    pageWidth / 2,
    signatureY + 7,
    { align: 'center' },
  );

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);

  const professionalId = prescription.user.crm
    ? `CRM ${prescription.user.crm}${prescription.user.crmUf ? `/${prescription.user.crmUf}` : ''}`
    : 'Profissional responsável';

  pdf.text(
    professionalId,
    pageWidth / 2,
    signatureY + 13,
    { align: 'center' },
  );

  // Rodapé em todas as páginas
  const totalPages = pdf.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    pdf.setPage(page);

    pdf.setFontSize(8);
    pdf.setTextColor(120, 120, 120);

    pdf.text(
      `Documento: ${prescription.id}`,
      margin,
      pageHeight - 10,
    );

    pdf.text(
      `Página ${page} de ${totalPages}`,
      pageWidth - margin,
      pageHeight - 10,
      { align: 'right' },
    );
  }

  pdf.save(`prescricao-medica-${prescription.id}.pdf`);
}