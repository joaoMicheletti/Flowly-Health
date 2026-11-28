
import { useEffect, useState } from 'react';
import {
  FileText,
  Pill,
  ClipboardCheck,
  FileCheck,
  ArrowLeft,
  Plus,
  Trash2,
  Download,
} from 'lucide-react';

import { toast } from 'sonner';
import { api } from '@/services/api';
import { generateAttendanceDeclarationPdf } from '@/utils/generate-attendance-declaration-pdf';

import { generateMedicalCertificatePdf } from '@/utils/generate-medical-certificate-pdf';

import { generatePrescriptionPdf } from '@/utils/generate-prescription-pdf';

type DocumentType = 'prescriptions' | 'attendance' | 'certificates';

interface Patient {
  id: string;
  name: string;
}

interface PrescriptionItem {
  medicationName: string;
  presentation: string;
  concentration: string;
  dose: string;
  route: string;
  frequency: string;
  duration: string;
  quantity: string;
  instructions: string;
}

interface PrescriptionHistoryItem {
  medicationName: string;
  presentation: string | null;
  concentration: string | null;
  dose: string;
  route: string;
  frequency: string;
  duration: string;
  quantity: string;
  instructions: string | null;
}

interface Prescription {
  id: string;
  issuedAt: string;
  status: string;
  notes?: string | null;
  items: PrescriptionHistoryItem[];
  patient: {
    name: string;
  };
  user: {
    name: string;
    crm: string | null;
    crmUf: string | null;
  };
}

interface AttendanceDeclaration {
  id: string;
  attendanceStartAt: string;
  attendanceEndAt: string;
  issuedAt: string;
  status: string;
  patient: {
    name: string;
  };
  user: {
    name: string;
    crm: string | null;
    crmUf: string | null;
  };
}

interface MedicalCertificate {
  id: string;
  startDate: string;
  endDate: string;
  issuedAt: string;
  status: string;
  patient: {
    name: string;
  };
  user: {
    name: string;
    crm: string | null;
    crmUf: string | null;
  };
}

interface Clinic {
  id?: string;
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

const documentTypes = [
  {
    id: 'prescriptions' as DocumentType,
    title: 'Prescrições médicas',
    description: 'Emitir e consultar prescrições de medicamentos.',
    icon: Pill,
  },
  {
    id: 'attendance' as DocumentType,
    title: 'Declarações de comparecimento',
    description: 'Registrar e emitir declarações de comparecimento.',
    icon: ClipboardCheck,
  },
  {
    id: 'certificates' as DocumentType,
    title: 'Atestados médicos',
    description: 'Emitir e consultar atestados médicos.',
    icon: FileCheck,
  },
];

const emptyItem: PrescriptionItem = {
  medicationName: '',
  presentation: '',
  concentration: '',
  dose: '',
  route: '',
  frequency: '',
  duration: '',
  quantity: '',
  instructions: '',
};

export function ClinicalDocumentsPage() {
  const [activeDocument, setActiveDocument] =
    useState<DocumentType | null>(null);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [attendanceDeclarations, setAttendanceDeclarations] =
  useState<AttendanceDeclaration[]>([]);


  const [attendanceStartAt, setAttendanceStartAt] = useState('');
  const [attendanceEndAt, setAttendanceEndAt] = useState('');

  const [medicalCertificates, setMedicalCertificates] =
  useState<MedicalCertificate[]>([]);

  const [certificateStartDate, setCertificateStartDate] = useState('');
  const [certificateEndDate, setCertificateEndDate] = useState('');

  const [items, setItems] = useState<PrescriptionItem[]>([
    { ...emptyItem },
  ]);

  const [notes, setNotes] = useState('');
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [saving, setSaving] = useState(false);

  const [clinic, setClinic] = useState<Clinic | null>(null);

  useEffect(() => {
    loadPatients();
    loadClinic();
  }, []);

  async function loadPatients() {
    setLoadingPatients(true);

    try {
      const response = await api.get(
        '/patients?page=1&limit=100&search=',
      );

      setPatients(response.data.data ?? []);
    } catch {
      toast.error('Não foi possível carregar os pacientes.');
    } finally {
      setLoadingPatients(false);
    }
  }

  async function loadPrescriptions(patientId: string) {
    if (!patientId) {
      setPrescriptions([]);
      return;
    }

    setLoadingHistory(true);

    try {
      const response = await api.get(
        `/prescriptions/patient/${patientId}`,
      );

      setPrescriptions(response.data);
    } catch {
      toast.error('Não foi possível carregar o histórico.');
      setPrescriptions([]);
    } finally {
      setLoadingHistory(false);
    }
  }

  async function loadAttendanceDeclarations(patientId: string) {
    if (!patientId) {
      setAttendanceDeclarations([]);
      return;
    }

    setLoadingHistory(true);

    try {
      const response = await api.get(
        `/attendance-declarations/patient/${patientId}`,
      );

      setAttendanceDeclarations(response.data);
    } catch {
      toast.error('Não foi possível carregar o histórico de declarações.');
      setAttendanceDeclarations([]);
    } finally {
      setLoadingHistory(false);
    }
  }

  async function loadMedicalCertificates(patientId: string) {
    if (!patientId) {
      setMedicalCertificates([]);
      return;
    }

    setLoadingHistory(true);

    try {
      const response = await api.get(
        `/medical-certificates/patient/${patientId}`,
      );

      setMedicalCertificates(response.data);
    } catch {
      toast.error('Não foi possível carregar o histórico de atestados.');
      setMedicalCertificates([]);
    } finally {
      setLoadingHistory(false);
    }
  }

  function handleSelectPatient(patientId: string) {
    setSelectedPatient(patientId);

    setPrescriptions([]);
    setAttendanceDeclarations([]);
    setMedicalCertificates([]);

    if (activeDocument === 'attendance') {
      loadAttendanceDeclarations(patientId);
    } else if (activeDocument === 'certificates') {
      loadMedicalCertificates(patientId);
    } else {
      loadPrescriptions(patientId);
    }
  }

  function updateItem(
    index: number,
    field: keyof PrescriptionItem,
    value: string,
  ) {
    setItems((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  function addItem() {
    setItems((current) => [...current, { ...emptyItem }]);
  }

  function removeItem(index: number) {
    setItems((current) => {
      if (current.length === 1) {
        toast.error('A prescrição precisa ter pelo menos um medicamento.');
        return current;
      }

      return current.filter((_, i) => i !== index);
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedPatient) {
      toast.error('Selecione um paciente.');
      return;
    }

    const invalidItem = items.some(
      (item) =>
        !item.medicationName.trim() ||
        !item.dose.trim() ||
        !item.route.trim() ||
        !item.frequency.trim() ||
        !item.duration.trim() ||
        !item.quantity.trim(),
    );

    if (invalidItem) {
      toast.error(
        'Preencha os campos obrigatórios de todos os medicamentos.',
      );
      return;
    }

    setSaving(true);

    try {
      await api.post('/prescriptions', {
        patientId: selectedPatient,
        notes: notes.trim() || undefined,
        items: items.map((item) => ({
          medicationName: item.medicationName.trim(),
          presentation: item.presentation.trim() || undefined,
          concentration: item.concentration.trim() || undefined,
          dose: item.dose.trim(),
          route: item.route.trim(),
          frequency: item.frequency.trim(),
          duration: item.duration.trim(),
          quantity: item.quantity.trim(),
          instructions: item.instructions.trim() || undefined,
        })),
      });

      toast.success('Prescrição emitida com sucesso!');

      setItems([{ ...emptyItem }]);
      setNotes('');

      await loadPrescriptions(selectedPatient);
    } catch (error: any) {
      const message = error.response?.data?.message;

      toast.error(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Não foi possível emitir a prescrição.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAttendanceSubmit(
  event: React.FormEvent<HTMLFormElement>,
) {
  event.preventDefault();

  if (!selectedPatient) {
    toast.error('Selecione um paciente.');
    return;
  }

  if (!attendanceStartAt || !attendanceEndAt) {
    toast.error('Informe o início e o término do comparecimento.');
    return;
  }

  const startDate = new Date(attendanceStartAt);
  const endDate = new Date(attendanceEndAt);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime())
  ) {
    toast.error('Informe datas e horários válidos.');
    return;
  }

  if (endDate <= startDate) {
    toast.error('O término deve ser posterior ao início.');
    return;
  }

  setSaving(true);

  try {
    await api.post('/attendance-declarations', {
      patientId: selectedPatient,
      attendanceStartAt: startDate.toISOString(),
      attendanceEndAt: endDate.toISOString(),
    });

    toast.success('Declaração emitida com sucesso!');

    setAttendanceStartAt('');
    setAttendanceEndAt('');

    await loadAttendanceDeclarations(selectedPatient);
  } catch (error: any) {
    const message = error.response?.data?.message;

    toast.error(
      Array.isArray(message)
        ? message.join(', ')
        : message || 'Não foi possível emitir a declaração.',
    );
  } finally {
    setSaving(false);
  }
}

  async function handleMedicalCertificateSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!selectedPatient) {
      toast.error('Selecione um paciente.');
      return;
    }

    if (!certificateStartDate || !certificateEndDate) {
      toast.error('Informe a data inicial e final do atestado.');
      return;
    }

    if (certificateEndDate < certificateStartDate) {
      toast.error('A data final deve ser igual ou posterior à data inicial.');
      return;
    }

    setSaving(true);

    try {
      await api.post('/medical-certificates', {
        patientId: selectedPatient,
        startDate: `${certificateStartDate}T00:00:00.000Z`,
        endDate: `${certificateEndDate}T00:00:00.000Z`,
      });

      toast.success('Atestado médico emitido com sucesso!');

      setCertificateStartDate('');
      setCertificateEndDate('');

      await loadMedicalCertificates(selectedPatient);
    } catch (error: any) {
      const message = error.response?.data?.message;

      toast.error(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Não foi possível emitir o atestado médico.',
      );
    } finally {
      setSaving(false);
    }
  }

  if (!activeDocument) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <FileText size={30} className="text-blue-600" />
            <h1 className="text-3xl font-bold text-slate-800">
              Documentos Clínicos
            </h1>
          </div>

          <p className="mt-2 text-slate-500">
            Gerencie e emita documentos médicos da clínica.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {documentTypes.map((document) => {
            const Icon = document.icon;

            return (
              <button
                key={document.id}
                type="button"
               onClick={() => {
                setActiveDocument(document.id);
                setSelectedPatient('');
                setPrescriptions([]);
                setAttendanceDeclarations([]);
                setMedicalCertificates([]);
              }}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={25} />
                </div>

                <h2 className="text-lg font-semibold text-slate-800">
                  {document.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {document.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  async function loadClinic() {
    try {
      const response = await api.get('/clinics/me');
      setClinic(response.data);
    } catch {
      toast.error('Não foi possível carregar os dados da clínica.');
    }
  }

  async function handleGenerateAttendancePdf(
    declaration: AttendanceDeclaration,
  ) {
    if (!clinic) {
      toast.error('Os dados da clínica ainda não foram carregados.');
      return;
    }

    try {
      await generateAttendanceDeclarationPdf(clinic, declaration);
      toast.success('PDF gerado com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      toast.error('Não foi possível gerar o PDF.');
    }
  }

  async function handleGenerateMedicalCertificatePdf(
    certificate: MedicalCertificate,
  ) {
    if (!clinic) {
      toast.error('Os dados da clínica ainda não foram carregados.');
      return;
    }

    try {
      await generateMedicalCertificatePdf(clinic, certificate);
      toast.success('Atestado médico gerado com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar atestado médico:', error);
      toast.error('Não foi possível gerar o atestado médico.');
    }
  }

  async function handleGeneratePrescriptionPdf(
    prescription: Prescription,
  ) {
    if (!clinic) {
      toast.error('Os dados da clínica ainda não foram carregados.');
      return;
    }

    try {
      await generatePrescriptionPdf(clinic, prescription);
      toast.success('Prescrição médica gerada com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar prescrição:', error);
      toast.error('Não foi possível gerar a prescrição médica.');
    }
  }


  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <button
        type="button"
        onClick={() => setActiveDocument(null)}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Voltar aos documentos
      </button>

      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          {activeDocument === 'attendance' ? (
            <ClipboardCheck size={28} />
          ) : activeDocument === 'certificates' ? (
            <FileCheck size={28} />
          ) : (
            <Pill size={28} />
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {activeDocument === 'attendance'
              ? 'Declarações de comparecimento'
              : activeDocument === 'certificates'
                ? 'Atestados médicos'
                : 'Prescrições médicas'}
          </h1>

          <p className="text-sm text-slate-500">
            {activeDocument === 'attendance'
              ? 'Emita e consulte declarações de comparecimento dos pacientes.'
              : activeDocument === 'certificates'
                ? 'Emita e consulte atestados médicos dos pacientes.'
                : 'Emita e consulte prescrições dos pacientes.'}
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Selecionar paciente
        </label>

        <select
          value={selectedPatient}
          onChange={(event) => handleSelectPatient(event.target.value)}
          disabled={loadingPatients}
          className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="">
            {loadingPatients
              ? 'Carregando pacientes...'
              : 'Selecione um paciente'}
          </option>

          {patients.map((patient) => (
            <option key={patient.id} value={patient.id}>
              {patient.name}
            </option>
          ))}
        </select>
      </div>
      
    {selectedPatient && (
      activeDocument === 'certificates' ? (
        <>
          <form
            onSubmit={handleMedicalCertificateSubmit}
            className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="mb-6 text-lg font-semibold text-slate-800">
              Novo atestado médico
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Data inicial do afastamento *
                </label>

                <input
                  type="date"
                  required
                  value={certificateStartDate}
                  onChange={(event) =>
                    setCertificateStartDate(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Data final do afastamento *
                </label>

                <input
                  type="date"
                  required
                  min={certificateStartDate || undefined}
                  value={certificateEndDate}
                  onChange={(event) =>
                    setCertificateEndDate(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Emitindo...' : 'Emitir atestado'}
              </button>
            </div>
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-slate-800">
              Histórico de atestados médicos
            </h2>

            {loadingHistory ? (
              <p className="text-sm text-slate-500">
                Carregando histórico...
              </p>
            ) : medicalCertificates.length === 0 ? (
              <p className="text-sm text-slate-500">
                Nenhum atestado encontrado para este paciente.
              </p>
            ) : (
              <div className="space-y-4">
                {medicalCertificates.map((certificate) => (
                  <div
                    key={certificate.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-slate-700">
                        Atestado médico
                      </h3>

                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        {certificate.status === 'ISSUED'
                          ? 'Emitido'
                          : certificate.status}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-sm text-slate-600">
                      <p>
                        <strong>Paciente:</strong>{' '}
                        {certificate.patient.name}
                      </p>

                      <p>
                        <strong>Início do afastamento:</strong>{' '}
                        {new Date(certificate.startDate).toLocaleDateString(
                          'pt-BR',
                          { timeZone: 'UTC' },
                        )}
                      </p>

                      <p>
                        <strong>Término do afastamento:</strong>{' '}
                        {new Date(certificate.endDate).toLocaleDateString(
                          'pt-BR',
                          { timeZone: 'UTC' },
                        )}
                      </p>

                      <p>
                        <strong>Emitido em:</strong>{' '}
                        {new Date(certificate.issuedAt).toLocaleString('pt-BR')}
                      </p>

                      <p>
                        <strong>Médico:</strong>{' '}
                        {certificate.user.name}
                      </p>

                      {certificate.user.crm && (
                        <p>
                          <strong>CRM:</strong>{' '}
                          {certificate.user.crm}
                          {certificate.user.crmUf
                            ? `/${certificate.user.crmUf}`
                            : ''}
                        </p>
                      )}

                      <button
                      type="button"
                      onClick={() => handleGenerateMedicalCertificatePdf(certificate)}
                      disabled={!clinic}
                      className="mt-4 flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Download size={16} />
                      Gerar PDF
                    </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : activeDocument === 'attendance' ? (
        <>
          <form
            onSubmit={handleAttendanceSubmit}
            className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="mb-6 text-lg font-semibold text-slate-800">
              Nova declaração de comparecimento
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Início do comparecimento *
                </label>

                <input
                  type="datetime-local"
                  required
                  value={attendanceStartAt}
                  onChange={(event) =>
                    setAttendanceStartAt(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Término do comparecimento *
                </label>

                <input
                  type="datetime-local"
                  required
                  value={attendanceEndAt}
                  onChange={(event) =>
                    setAttendanceEndAt(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Emitindo...' : 'Emitir declaração'}
              </button>
            </div>
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-slate-800">
              Histórico de declarações
            </h2>

            {loadingHistory ? (
              <p className="text-sm text-slate-500">
                Carregando histórico...
              </p>
            ) : attendanceDeclarations.length === 0 ? (
              <p className="text-sm text-slate-500">
                Nenhuma declaração encontrada para este paciente.
              </p>
            ) : (
              <div className="space-y-4">
                {attendanceDeclarations.map((declaration) => (
                  <div
                    key={declaration.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-slate-700">
                        Declaração de comparecimento
                      </h3>

                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        {declaration.status === 'ISSUED'
                          ? 'Emitida'
                          : declaration.status}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-sm text-slate-600">
                      <p>
                        <strong>Paciente:</strong>{' '}
                        {declaration.patient.name}
                      </p>

                      <p>
                        <strong>Início:</strong>{' '}
                        {new Date(
                          declaration.attendanceStartAt
                        ).toLocaleString('pt-BR')}
                      </p>

                      <p>
                        <strong>Término:</strong>{' '}
                        {new Date(
                          declaration.attendanceEndAt
                        ).toLocaleString('pt-BR')}
                      </p>

                      <p>
                        <strong>Emitida em:</strong>{' '}
                        {new Date(
                          declaration.issuedAt
                        ).toLocaleString('pt-BR')}
                      </p>

                      <p>
                        <strong>Médico:</strong>{' '}
                        {declaration.user.name}
                      </p>

                      {declaration.user.crm && (
                        <p>
                          <strong>CRM:</strong>{' '}
                          {declaration.user.crm}
                          {declaration.user.crmUf
                            ? `/${declaration.user.crmUf}`
                            : ''}
                        </p>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => handleGenerateAttendancePdf(declaration)}
                        disabled={!clinic}
                        className="mt-4 flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Download size={16} />
                        Gerar PDF
                      </button>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="mb-6 text-lg font-semibold text-slate-800">
              Nova prescrição
            </h2>

            <div className="space-y-6">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-700">
                      Medicamento {index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-500 hover:text-red-700"
                      title="Remover medicamento"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm text-slate-600">
                        Nome do medicamento *
                      </label>
                      <input
                        required
                        value={item.medicationName}
                        onChange={(e) =>
                          updateItem(index, 'medicationName', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        placeholder="Ex.: Paracetamol"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-slate-600">
                        Apresentação
                      </label>
                      <input
                        value={item.presentation}
                        onChange={(e) =>
                          updateItem(index, 'presentation', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        placeholder="Ex.: Comprimido"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-slate-600">
                        Concentração
                      </label>
                      <input
                        value={item.concentration}
                        onChange={(e) =>
                          updateItem(index, 'concentration', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        placeholder="Ex.: 500 mg"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-slate-600">
                        Dose *
                      </label>
                      <input
                        required
                        value={item.dose}
                        onChange={(e) =>
                          updateItem(index, 'dose', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        placeholder="Ex.: 1 comprimido"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-slate-600">
                        Via de administração *
                      </label>
                      <input
                        required
                        value={item.route}
                        onChange={(e) =>
                          updateItem(index, 'route', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        placeholder="Ex.: Oral"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-slate-600">
                        Frequência *
                      </label>
                      <input
                        required
                        value={item.frequency}
                        onChange={(e) =>
                          updateItem(index, 'frequency', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        placeholder="Ex.: A cada 8 horas"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-slate-600">
                        Duração *
                      </label>
                      <input
                        required
                        value={item.duration}
                        onChange={(e) =>
                          updateItem(index, 'duration', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        placeholder="Ex.: 5 dias"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-slate-600">
                        Quantidade *
                      </label>
                      <input
                        required
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(index, 'quantity', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        placeholder="Ex.: 15 comprimidos"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm text-slate-600">
                        Instruções adicionais
                      </label>
                      <textarea
                        value={item.instructions}
                        onChange={(e) =>
                          updateItem(index, 'instructions', e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                        rows={2}
                        placeholder="Orientações adicionais para o paciente"
                      />
                    </div>
                  </div>
                </div>
              ))}

            </div>

            <button
              type="button"
              onClick={addItem}
              className="mt-5 flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
            >
              <Plus size={17} />
              Adicionar medicamento
            </button>

            <div className="mt-6">
              <label className="mb-1 block text-sm text-slate-600">
                Observações gerais da prescrição
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                rows={3}
                placeholder="Observações adicionais..."
              />
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Salvando...' : 'Emitir prescrição'}
              </button>
            </div>
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-slate-800">
              Histórico de prescrições
            </h2>

            {loadingHistory ? (
              <p className="text-sm text-slate-500">
                Carregando histórico...
              </p>
            ) : prescriptions.length === 0 ? (
              <p className="text-sm text-slate-500">
                Nenhuma prescrição encontrada para este paciente.
              </p>
            ) : (
              <div className="space-y-4">
                {prescriptions.map((prescription) => (
                  <div
                    key={prescription.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <p className="mb-3 text-sm font-semibold text-slate-700">
                      Emitida em:{' '}
                      {new Date(prescription.issuedAt).toLocaleString('pt-BR')}
                    </p>

                    <ul className="space-y-2">
                      {prescription.items?.map((item, index) => (
                        <li key={index} className="text-sm text-slate-600">
                          <strong>{item.medicationName}</strong>
                          {' — '}
                          {item.dose}, {item.route}, {item.frequency}, por{' '}
                          {item.duration}.
                        </li>
                      ))}
                    </ul>

                    {prescription.notes && (
                      <p className="mt-3 text-sm text-slate-500">
                        Observações: {prescription.notes}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => handleGeneratePrescriptionPdf(prescription)}
                      disabled={!clinic}
                      className="mt-4 flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Download size={16} />
                      Gerar PDF
                    </button>

                    
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )
    )}
    </div>
  );
}
