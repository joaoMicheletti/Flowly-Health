
import { useEffect, useState, type ChangeEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/services/api';
import { isAdmin } from '@/utils/permissions';

interface ClinicForm {
  name: string;
  email: string;
  phone: string;
  cnpj: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  logoUrl: string;
}

const initialForm: ClinicForm = {
  name: '',
  email: '',
  phone: '',
  cnpj: '',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
  logoUrl: '',
};

export function ClinicSettingsPage() {
  const [form, setForm] = useState<ClinicForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadClinic() {
      try {
        const response = await api.get('/clinics/me');

        setForm({
          name: response.data.name ?? '',
          email: response.data.email ?? '',
          phone: response.data.phone ?? '',
          cnpj: response.data.cnpj ?? '',
          zipCode: response.data.zipCode ?? '',
          street: response.data.street ?? '',
          number: response.data.number ?? '',
          complement: response.data.complement ?? '',
          neighborhood: response.data.neighborhood ?? '',
          city: response.data.city ?? '',
          state: response.data.state ?? '',
          logoUrl: response.data.logoUrl ?? '',
        });
      } catch (error) {
        console.error(error);
        toast.error('Não foi possível carregar os dados da clínica.');
      } finally {
        setLoading(false);
      }
    }

    loadClinic();
  }, []);

  function handleChange(
    field: keyof ClinicForm,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  }

  async function handleSubmit() {
    if (!form.name.trim()) {
      toast.error('Informe o nome da clínica.');
      return;
    }

    try {
      setSaving(true);

      await api.patch('/clinics/me', form);

      toast.success('Dados da clínica atualizados com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Não foi possível atualizar os dados da clínica.');
    } finally {
      setSaving(false);
    }
  }

  if (!isAdmin()) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-10">
        <p className="text-slate-500">
          Carregando dados da clínica...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Configurações da Clínica
        </h1>

        <p className="mt-2 text-slate-500">
          Gerencie os dados institucionais da sua clínica.
        </p>
      </div>

      <div className="space-y-8 rounded-2xl bg-white p-8 shadow-sm">
        <section>
          <h2 className="mb-5 text-lg font-semibold text-slate-800">
            Informações institucionais
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Nome da clínica *
              </label>
              <Input
                placeholder="Nome da clínica"
                value={form.name}
                onChange={(e) => handleChange('name', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                E-mail
              </label>
              <Input
                type="email"
                placeholder="contato@clinica.com"
                value={form.email}
                onChange={(e) => handleChange('email', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Telefone
              </label>
              <Input
                placeholder="(11) 99999-9999"
                value={form.phone}
                onChange={(e) => handleChange('phone', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                CNPJ
              </label>
              <Input
                placeholder="00.000.000/0001-00"
                value={form.cnpj}
                onChange={(e) => handleChange('cnpj', e)}
              />
            </div>
          </div>
        </section>

        <div className="border-t border-slate-200" />

        <section>
          <h2 className="mb-5 text-lg font-semibold text-slate-800">
            Endereço da clínica
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                CEP
              </label>
              <Input
                placeholder="00000-000"
                value={form.zipCode}
                onChange={(e) => handleChange('zipCode', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Rua
              </label>
              <Input
                placeholder="Nome da rua"
                value={form.street}
                onChange={(e) => handleChange('street', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Número
              </label>
              <Input
                placeholder="Número"
                value={form.number}
                onChange={(e) => handleChange('number', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Complemento
              </label>
              <Input
                placeholder="Sala, conjunto, andar..."
                value={form.complement}
                onChange={(e) => handleChange('complement', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Bairro
              </label>
              <Input
                placeholder="Bairro"
                value={form.neighborhood}
                onChange={(e) => handleChange('neighborhood', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Cidade
              </label>
              <Input
                placeholder="Cidade"
                value={form.city}
                onChange={(e) => handleChange('city', e)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Estado (UF)
              </label>
              <Input
                placeholder="SP"
                value={form.state}
                onChange={(e) => handleChange('state', e)}
              />
            </div>
          </div>
        </section>

        <div className="border-t border-slate-200" />

        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-800">
            Identidade visual
          </h2>

          <p className="mb-4 text-sm text-slate-500">
            Informe o endereço de uma imagem para utilizar como logotipo nos documentos.
          </p>

          <Input
            placeholder="https://site.com.br/logo.png"
            value={form.logoUrl}
            onChange={(e) => handleChange('logoUrl', e)}
          />
        </section>

        <div className="flex justify-end border-t border-slate-200 pt-6">
          <Button onClick={handleSubmit}>
            {saving ? 'Salvando...' : 'Salvar alterações'}
          </Button>
        </div>
      </div>
    </div>
  );
}
