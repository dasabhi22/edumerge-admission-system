import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function Applicants() {
  const [applicants, setApplicants] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/applicants').then(r => setApplicants(r.data));
    API.get('/masters/programs').then(r => setPrograms(r.data));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await API.post('/applicants', form);
      setMsg('Applicant created successfully!');
      setForm({});
      const r = await API.get('/applicants');
      setApplicants(r.data);
      setTimeout(() => setShowForm(false), 1000);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  const statusColor = { Applied: 'gray', Allocated: 'blue', Confirmed: 'green', Rejected: 'red' };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Applicants</h2>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm">
          + Add Applicant
        </button>
      </div>

      {showForm && (
        <div className="bg-white border rounded-lg p-6 mb-6">
          <h3 className="font-semibold text-gray-700 mb-4">New Applicant</h3>
          {msg && <div className={`p-2 rounded mb-3 text-sm ${msg.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{msg}</div>}
          <form onSubmit={submit} className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { name: 'first_name', label: 'First Name' },
              { name: 'last_name', label: 'Last Name' },
              { name: 'email', label: 'Email', type: 'email' },
              { name: 'phone', label: 'Phone' },
              { name: 'dob', label: 'Date of Birth', type: 'date' },
              { name: 'marks', label: 'Marks / Percentage', type: 'number' },
              { name: 'qualifying_exam', label: 'Qualifying Exam' },
              { name: 'allotment_number', label: 'Allotment No. (if any)' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-sm text-gray-600 mb-1">{f.label}</label>
                <input type={f.type || 'text'} value={form[f.name] || ''}
                  onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                  required={!['allotment_number', 'marks', 'qualifying_exam'].includes(f.name)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
              </div>
            ))}

            {[
              { name: 'gender', label: 'Gender', opts: ['Male', 'Female', 'Other'] },
              { name: 'category', label: 'Category', opts: ['GM', 'SC', 'ST', 'OBC', 'EWS'] },
              { name: 'entry_type', label: 'Entry Type', opts: ['Regular', 'Lateral'] },
              { name: 'quota_type', label: 'Quota Type', opts: ['KCET', 'COMEDK', 'Management'] },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-sm text-gray-600 mb-1">{f.label}</label>
                <select value={form[f.name] || ''} onChange={e => setForm({ ...form, [f.name]: e.target.value })} required
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm">
                  <option value="">-- Select --</option>
                  {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}

            <div>
              <label className="block text-sm text-gray-600 mb-1">Program</label>
              <select value={form.program_id || ''} onChange={e => setForm({ ...form, program_id: e.target.value })} required
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm">
                <option value="">-- Select --</option>
                {programs.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
              </select>
            </div>

            <div className="col-span-2 md:col-span-3">
              <label className="block text-sm text-gray-600 mb-1">Address</label>
              <textarea value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm" rows="2" />
            </div>

            <div className="col-span-2 md:col-span-3 flex gap-3">
              <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 text-sm">Save Applicant</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg border overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="bg-gray-50 text-left text-gray-500">
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Program</th>
            <th className="px-4 py-3">Quota</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Action</th>
          </tr></thead>
          <tbody>
            {applicants.map(a => (
              <tr key={a.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{a.first_name} {a.last_name}</td>
                <td className="px-4 py-3 text-gray-500">{a.email}</td>
                <td className="px-4 py-3">{a.program_name || '—'}</td>
                <td className="px-4 py-3">{a.quota_type}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs bg-${statusColor[a.status]}-100 text-${statusColor[a.status]}-700`}>
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => navigate(`/applicants/${a.id}`)}
                    className="text-blue-600 hover:underline text-xs">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!applicants.length && <p className="text-center text-gray-400 py-8">No applicants yet.</p>}
      </div>
    </div>
  );
}