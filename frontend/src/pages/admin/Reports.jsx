import { useState } from 'react';
import { FileText, Download, TrendingUp, Users, DollarSign, Archive } from 'lucide-react';
import { REPORTS, loadReport, downloadCsv, downloadPdf } from '../../utils/reports';
import { isoDaysAgo } from '../../utils/format';

const cards = [
  { id: 'sales', desc: 'Every sale with its customer, quantity, value and dispatch status.', icon: TrendingUp, style: 'text-blue-600 bg-blue-50' },
  { id: 'production', desc: 'Production batches with raw material used, bricks fired and rejection rates.', icon: Archive, style: 'text-terracotta-600 bg-orange-50' },
  { id: 'finance', desc: 'All recorded income and expenses with the balance for the period.', icon: DollarSign, style: 'text-green-600 bg-green-50' },
  { id: 'workers', desc: 'Current attendance and estimated payroll for every worker.', icon: Users, style: 'text-purple-600 bg-purple-50' },
];

const PERIODS = [
  { id: '30', label: 'Last 30 days', from: () => isoDaysAgo(29) },
  { id: '90', label: 'Last 90 days', from: () => isoDaysAgo(89) },
  { id: 'year', label: 'Year to date', from: () => `${new Date().getUTCFullYear()}-01-01` },
  { id: 'all', label: 'All time', from: () => '' },
];

export default function AdminReports() {
  const [periodId, setPeriodId] = useState('30');
  const [busy, setBusy] = useState('');
  const period = PERIODS.find((p) => p.id === periodId);

  const create = async (id, format) => {
    const report = REPORTS[id];
    setBusy(`${id}-${format}`);
    try {
      const rows = await loadReport(report, period.from());
      if (rows.length === 0) alert('There are no records in this period.');
      else if (format === 'csv') downloadCsv(report, rows);
      else await downloadPdf(report, rows, report.dateOf ? period.label : 'Current');
    } catch (error) {
      alert(error.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap gap-4 justify-between items-center border-b border-gray-100 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-brown-900 mb-1">Reports</h2>
          <p className="text-gray-500 text-sm">Create PDF and CSV reports from the current records.</p>
        </div>
        <select aria-label="Report period" value={periodId} onChange={(e) => setPeriodId(e.target.value)} className="bg-white border border-gray-200 text-gray-600 text-sm font-medium rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-terracotta-500 shadow-sm">
          {PERIODS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map(({ id, desc, icon: Icon, style }) => (
          <div key={id} className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex items-start gap-5 mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${style}`}><Icon className="w-7 h-7" /></div>
              <div>
                <h3 className="text-xl font-bold text-brown-900 mb-2">{REPORTS[id].title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            </div>
            <div className="mt-auto grid grid-cols-2 gap-3 border-t border-gray-100 pt-6">
              <button type="button" disabled={Boolean(busy)} onClick={() => create(id, 'pdf')} className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50">
                <FileText className="w-4 h-4" /> {busy === `${id}-pdf` ? 'Creating...' : 'PDF'}
              </button>
              <button type="button" disabled={Boolean(busy)} onClick={() => create(id, 'csv')} className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-sm font-bold text-terracotta-600 hover:border-terracotta-500 transition-colors disabled:opacity-50">
                <Download className="w-4 h-4" /> {busy === `${id}-csv` ? 'Creating...' : 'CSV'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
