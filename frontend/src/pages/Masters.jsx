import { useEffect, useState } from 'react';
import API from '../api';

export default function Masters() {
  const [tab, setTab] = useState('institutions');
  const [data, setData] = useState({ institutions: [], campuses: [], departments: [], programs: [], quotas: [] });
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [inst, camp, dept, prog, quot] = await Promise.all([
      API.get('/masters/institutions'), API.get('/masters/campuses'),
      API.get('/masters/departments'), API.get('/masters/programs'),
      API.get('/masters/quotas')
    ]);
    setData({ institutions: inst.data, campuses: camp.data, departments: dept.data, programs: prog.data, quotas: quot.data });
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await API.post(`/masters/${tab}`, form);
      setMsg('Saved successfully!');
      setForm({});
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error saving');
    }
  };

  const tabs = ['institutions', 'campuses', 'departments', 'programs', 'quotas'];

  const renderForm = () => {
    if (tab === "institutions")
      return (
        <>
          <Field
            label="Name"
            value={form.name || ""}
            onChange={(v) => setForm({ ...form, name: v })}
          />
          <Field
            label="Code"
            value={form.code || ""}
            onChange={(v) => setForm({ ...form, code: v })}
          />
        </>
      );
    if (tab === "campuses")
      return (
        <>
          <Select
            label="Institution"
            options={data.institutions.map((i) => ({
              value: i.id,
              label: i.name,
            }))}
            value={form.institution_id || ""}
            onChange={(v) => setForm({ ...form, institution_id: v })}
          />
          <Field
            label="Campus Name"
            value={form.name || ""}
            onChange={(v) => setForm({ ...form, name: v })}
          />
        </>
      );
    if (tab === "departments")
      return (
        <>
          <Select
            label="Campus"
            options={data.campuses.map((c) => ({ value: c.id, label: c.name }))}
            value={form.campus_id || ""}
            onChange={(v) => setForm({ ...form, campus_id: v })}
          />
          <Field
            label="Department Name"
            value={form.name || ""}
            onChange={(v) => setForm({ ...form, name: v })}
          />
        </>
      );
    if (tab === "programs")
      return (
        <>
          <Select
            label="Department"
            options={data.departments.map((d) => ({
              value: d.id,
              label: d.name,
            }))}
            value={form.department_id || ""}
            onChange={(v) => setForm({ ...form, department_id: v })}
          />
          <Field
            label="Program Name"
            value={form.name || ""}
            onChange={(v) => setForm({ ...form, name: v })}
          />
          <Field
            label="Code (e.g. CSE)"
            value={form.code || ""}
            onChange={(v) => setForm({ ...form, code: v })}
          />
          <Select
            label="Course Type"
            options={[
              { value: "UG", label: "UG" },
              { value: "PG", label: "PG" },
            ]}
            value={form.course_type || ""}
            onChange={(v) => setForm({ ...form, course_type: v })}
          />
          <Select
            label="Entry Type"
            options={[
              { value: "Regular", label: "Regular" },
              { value: "Lateral", label: "Lateral" },
            ]}
            value={form.entry_type || ""}
            onChange={(v) => setForm({ ...form, entry_type: v })}
          />
          <Field
            label="Total Intake"
            type="number"
            value={form.total_intake || ""}
            onChange={(v) => setForm({ ...form, total_intake: Number(v) })}
          />
          <Field
            label="Academic Year (e.g. 2026-27)"
            value={form.academic_year || ""}
            onChange={(v) => setForm({ ...form, academic_year: v })}
          />
        </>
      );
    if (tab === "quotas")
      return (
        <>
          <Select
            label="Program"
            options={data.programs.map((p) => ({
              value: p.id,
              label: `${p.name} (Intake: ${p.total_intake})`,
            }))}
            value={form.program_id || ""}
            onChange={(v) => setForm({ ...form, program_id: Number(v) })}
          />{" "}
          <Select
            label="Quota Name"
            options={["KCET", "COMEDK", "Management"].map((q) => ({
              value: q,
              label: q,
            }))}
            value={form.quota_name || ""}
            onChange={(v) => setForm({ ...form, quota_name: v })}
          />
          <Field
            label="Total Seats"
            type="number"
            value={form.total_seats || ""}
            onChange={(v) => setForm({ ...form, total_seats: Number(v) })}
          />{" "}
        </>
      );
  };

  const renderTable = () => {
    if (tab === 'institutions') return (
      <Table headers={['Name', 'Code']} rows={data.institutions.map(i => [i.name, i.code])} />
    );
    if (tab === 'campuses') return (
      <Table headers={['Name', 'Institution']} rows={data.campuses.map(c => [c.name, c.institution_name])} />
    );
    if (tab === 'departments') return (
      <Table headers={['Name', 'Campus']} rows={data.departments.map(d => [d.name, d.campus_name])} />
    );
    if (tab === 'programs') return (
      <Table headers={['Name', 'Code', 'Type', 'Intake']} rows={data.programs.map(p => [p.name, p.code, p.course_type, p.total_intake])} />
    );
    if (tab === 'quotas') return (
      <Table headers={['Program', 'Quota', 'Total', 'Filled', 'Remaining']}
        rows={data.quotas.map(q => [q.program_name, q.quota_name, q.total_seats, q.filled_seats, q.total_seats - q.filled_seats])} />
    );
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Master Setup</h2>
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(t => (
          <button key={t} onClick={() => { setTab(t); setForm({}); setMsg(''); }}
            className={`px-4 py-2 rounded capitalize text-sm font-medium ${tab === t ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-semibold text-gray-700 mb-3 capitalize">Add {tab.slice(0, -1)}</h3>
          {msg && <div className={`p-2 rounded mb-3 text-sm ${msg.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{msg}</div>}
          <form onSubmit={submit} className="space-y-3">
            {renderForm()}
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm">Save</button>
          </form>
        </div>
        <div className="bg-white rounded-lg border p-4 overflow-x-auto">
          <h3 className="font-semibold text-gray-700 mb-3 capitalize">Existing {tab}</h3>
          {renderTable()}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} required
        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
    </div>
  );
}

function Select({ label, options, value, onChange }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} required
        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
        <option value="">-- Select --</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Table({ headers, rows }) {
  if (!rows.length) return <p className="text-gray-400 text-sm">No records yet.</p>;
  return (
    <table className="w-full text-sm">
      <thead><tr className="text-left text-gray-500 border-b">
        {headers.map(h => <th key={h} className="pb-2 pr-4">{h}</th>)}
      </tr></thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b last:border-0">
            {row.map((cell, j) => <td key={j} className="py-2 pr-4">{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}