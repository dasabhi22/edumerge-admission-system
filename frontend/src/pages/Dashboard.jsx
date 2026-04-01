import { useEffect, useState } from 'react';
import API from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    API.get('/dashboard').then(r => setData(r.data));
  }, []);

  if (!data) return <div className="p-6 text-gray-500">Loading...</div>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-6">Dashboard</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Intake', value: data.totalIntake, color: 'blue' },
          { label: 'Confirmed', value: data.admitted, color: 'green' },
          { label: 'Pending Docs', value: data.pendingDocs, color: 'yellow' },
          { label: 'Fee Pending', value: data.pendingFees, color: 'red' },
        ].map(card => (
          <div key={card.label} className={`bg-${card.color}-50 border border-${card.color}-200 rounded-lg p-4`}>
            <div className={`text-2xl font-bold text-${card.color}-700`}>{card.value}</div>
            <div className={`text-sm text-${card.color}-600`}>{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-semibold text-gray-700 mb-3">Quota-wise seats</h3>
          {data.quotaStats.map(q => (
            <div key={q.quota_name} className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium">{q.quota_name}</span>
                <span className="text-gray-500">{q.filled}/{q.total}</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${q.total ? (q.filled / q.total) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-semibold text-gray-700 mb-3">Program-wise filling</h3>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-500 border-b">
              <th className="pb-2">Program</th><th className="pb-2">Intake</th><th className="pb-2">Filled</th>
            </tr></thead>
            <tbody>
              {data.programs.map((p, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2">{p.name}</td>
                  <td className="py-2">{p.total_intake}</td>
                  <td className="py-2">{p.filled || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}