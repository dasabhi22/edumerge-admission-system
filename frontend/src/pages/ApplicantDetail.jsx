import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api';

export default function ApplicantDetail() {
  const { id } = useParams();
  const [applicant, setApplicant] = useState(null);
  const [quotas, setQuotas] = useState([]);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success'); // 'success' or 'error'

  const load = async () => {
    const r = await API.get(`/applicants/${id}`);
    setApplicant(r.data);
    const q = await API.get('/masters/quotas');
    setQuotas(q.data.filter(qt => qt.program_id == r.data.program_id && qt.quota_name === r.data.quota_type));
  };

  useEffect(() => { load(); }, []);

  const showMsg = (text, type = 'success') => {
    setMsg(text);
    setMsgType(type);
  };

  const updateDoc = async (docId, status) => {
    await API.put(`/applicants/${id}/documents/${docId}`, { status });
    load();
  };

  const allocateSeat = async () => {
    setMsg('');
    const quota = quotas[0];
    if (!quota) return showMsg('No matching quota found for this program and quota type.', 'error');
    try {
      await API.post('/allocations/allocate', {
        applicant_id: Number(id),
        program_id: Number(applicant.program_id),
        quota_id: Number(quota.id)
      });
      showMsg('Seat allocated successfully!');
      load();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Allocation error', 'error');
    }
  };

  const updateFee = async () => {
    try {
      await API.put(`/allocations/fee/${id}`, { fee_status: 'Paid' });
      showMsg('Fee marked as paid!');
      load();
    } catch (err) {
      showMsg('Failed to update fee', 'error');
    }
  };

  const confirmAdmission = async () => {
    setMsg('');
    try {
      const res = await API.post(`/allocations/confirm/${id}`);
      showMsg(`Admission confirmed! Number: ${res.data.admission_number}`);
      load();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Confirmation error', 'error');
    }
  };

  if (!applicant) return <div className="p-6 text-gray-500">Loading...</div>;

  const docStatus = {
    Pending: 'bg-yellow-100 text-yellow-700',
    Submitted: 'bg-blue-100 text-blue-700',
    Verified: 'bg-green-100 text-green-700'
  };

  const allDocsVerified = applicant.documents?.every(d => d.status === 'Verified');

  return (
    <div className="p-6 max-w-3xl">
      <h2 className="text-xl font-bold text-gray-800 mb-1">
        {applicant.first_name} {applicant.last_name}
      </h2>
      <p className="text-gray-500 text-sm mb-6">{applicant.email} · {applicant.phone}</p>

      {/* Message banner */}
      {msg && (
        <div className={`p-3 rounded mb-4 text-sm font-medium ${
          msgType === 'error' ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-green-100 text-green-700 border border-green-200'
        }`}>
          {msg}
        </div>
      )}

      {/* Info Cards */}
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <InfoCard label="Program" value={applicant.program_name} />
        <InfoCard label="Quota" value={applicant.quota_type} />
        <InfoCard label="Category" value={applicant.category} />
        <InfoCard label="Entry Type" value={applicant.entry_type} />
        <InfoCard label="Marks" value={applicant.marks} />
        <InfoCard label="Status" value={applicant.status} highlight={
          applicant.status === 'Confirmed' ? 'green' :
          applicant.status === 'Allocated' ? 'blue' : 'gray'
        } />
        {applicant.allotment_number && <InfoCard label="Allotment No." value={applicant.allotment_number} />}
      </div>

      {/* Documents */}
      <div className="bg-white border rounded-lg p-4 mb-4">
        <h3 className="font-semibold text-gray-700 mb-3">Documents</h3>
        {applicant.documents?.map(doc => (
          <div key={doc.id} className="flex items-center justify-between py-2 border-b last:border-0">
            <span className="text-sm">{doc.doc_name}</span>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full ${docStatus[doc.status]}`}>
                {doc.status}
              </span>
              {doc.status !== 'Verified' && (
                <select value={doc.status} onChange={e => updateDoc(doc.id, e.target.value)}
                  className="text-xs border rounded px-2 py-1">
                  {['Pending', 'Submitted', 'Verified'].map(s =>
                    <option key={s} value={s}>{s}</option>
                  )}
                </select>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── SEAT ALLOCATION button (only when Applied) ── */}
      {applicant.status === 'Applied' && (
        <div className="bg-white border rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-gray-700 mb-2">Seat Allocation</h3>
          <p className="text-sm text-gray-500 mb-3">
            Quota: <strong>{applicant.quota_type}</strong> ·{' '}
            {quotas[0] ? `Available: ${quotas[0].total_seats - quotas[0].filled_seats} seats` : 'No quota configured'}
          </p>
          <button onClick={allocateSeat}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 text-sm font-medium">
            Allocate Seat
          </button>
        </div>
      )}

      {/* ── ADMISSION SECTION (shows after allocation) ── */}
      {(applicant.status === 'Allocated' || applicant.status === 'Confirmed') && (
        <div className="bg-white border rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-gray-700 mb-4">Admission & Fee</h3>

          {/* No admission record warning */}
          {!applicant.admission && (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-3 text-sm text-yellow-800">
              ⚠ No admission record found in DB. Please run the SQL fix in DBeaver to insert the record manually, then refresh.
            </div>
          )}

          {applicant.admission && (
            <>
              {/* Fee Status */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Fee Status</p>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    applicant.admission.fee_status === 'Paid'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {applicant.admission.fee_status}
                  </span>
                </div>

                {/* Mark Fee Paid button */}
                {applicant.admission.fee_status === 'Pending' && !applicant.admission.admission_number && (
                  <button onClick={updateFee}
                    className="bg-yellow-500 text-white px-4 py-2 rounded text-sm hover:bg-yellow-600 font-medium">
                    Mark Fee as Paid
                  </button>
                )}
              </div>

              {/* Confirm Admission button — only after fee paid */}
              {applicant.admission.fee_status === 'Paid' && !applicant.admission.admission_number && (
                <div className="border-t pt-4">
                  {!allDocsVerified && (
                    <p className="text-xs text-orange-600 mb-2">
                      ⚠ Some documents are not yet verified. You can still confirm.
                    </p>
                  )}
                  <button onClick={confirmAdmission}
                    className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 text-sm font-medium">
                    Confirm Admission & Generate Number
                  </button>
                </div>
              )}

              {/* Admission Number (after confirmation) */}
              {applicant.admission.admission_number && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-2">
                  <p className="text-xs text-green-600 mb-1 font-medium uppercase tracking-wide">
                    Admission Number
                  </p>
                  <p className="font-mono font-bold text-green-800 text-lg">
                    {applicant.admission.admission_number}
                  </p>
                  {applicant.admission.confirmed_at && (
                    <p className="text-xs text-green-500 mt-1">
                      Confirmed on: {new Date(applicant.admission.confirmed_at).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value, highlight }) {
  const colors = {
    green: 'bg-green-50 border border-green-200',
    blue: 'bg-blue-50 border border-blue-200',
    gray: 'bg-gray-50',
  };
  return (
    <div className={`rounded p-3 ${highlight ? colors[highlight] : 'bg-gray-50'}`}>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-800">{value ?? '—'}</p>
    </div>
  );
}