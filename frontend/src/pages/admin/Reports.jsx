import { FileText, Download, TrendingUp, Users, DollarSign, Archive } from 'lucide-react';

const reports = [
  { id: 'rep-sales', title: 'Sales & Revenue Report', desc: 'Detailed breakdown of all orders, dispatched shipments, and revenue generated in PKR.', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'rep-prod', title: 'Production & Yield', desc: 'Daily and monthly production logs including raw material usage and rejection rates.', icon: Archive, color: 'text-terracotta-600', bg: 'bg-terracotta-50' },
  { id: 'rep-finance', title: 'Financial Audit', desc: 'Comprehensive ledger of all recorded expenses, utility bills, and income for accounting.', icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
  { id: 'rep-workers', title: 'Labor & Payroll', desc: 'Attendance records and estimated payroll for all contract and daily wage workers.', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
];

export default function AdminReports() {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-100 pb-6">
        <div>
           <h2 className="text-2xl font-bold text-brown-900 mb-1">Generated Reports</h2>
           <p className="text-gray-500 text-sm">Download comprehensive PDF and CSV reports for stakeholders.</p>
        </div>
        <div className="flex gap-4 items-center">
          <select className="bg-white border border-gray-200 text-gray-600 text-sm font-medium rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-terracotta-500 shadow-sm">
            <option>Last 30 Days (Oct 2024)</option>
            <option>Last Quarter</option>
            <option>Year to Date</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <div key={report.id} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col hover:border-terracotta-200 transition-colors group">
              <div className="flex items-start gap-5 mb-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${report.bg} ${report.color}`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-brown-900 mb-2">{report.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{report.desc}</p>
                </div>
              </div>
              <div className="mt-auto grid grid-cols-2 gap-3 border-t border-gray-100 pt-6">
                <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                  <FileText className="w-4 h-4" /> View PDF
                </button>
                <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-sm font-bold text-terracotta-600 hover:bg-terracotta-50 hover:border-terracotta-200 transition-colors">
                  <Download className="w-4 h-4" /> Download CSV
                </button>
              </div>
            </div>
          )
        })}
      </div>

    </div>
  );
}
