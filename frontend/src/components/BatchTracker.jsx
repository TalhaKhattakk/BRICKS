import { useState } from 'react';
import { Check, MoreHorizontal } from 'lucide-react';

const STEPS = ['MIXING', 'SHAPING', 'DRYING', 'FIRING', 'QC INSPECTION', 'READY'];

// Shows how far a batch has got. Finished batches (COMPLETED) are not listed.
export default function BatchTracker({ productions }) {
  const [chosen, setChosen] = useState('');
  const batches = productions.filter((p) => STEPS.includes(p.status));
  const batch = batches.find((p) => p._id === chosen) || batches[0];
  const reached = batch ? STEPS.indexOf(batch.status) : -1;

  return (
    <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
      <div className="flex flex-wrap gap-3 justify-between items-center mb-8">
        <h3 className="text-sm font-bold text-gray-500 tracking-widest uppercase">Batch Tracker</h3>
        {batch && (
          <select aria-label="Batch to track" value={batch._id} onChange={(e) => setChosen(e.target.value)} className="bg-white border border-gray-200 text-brown-900 text-sm font-bold rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-terracotta-500">
            {batches.map((p) => <option key={p._id} value={p._id}>{p.batchId}</option>)}
          </select>
        )}
      </div>
      {!batch && <p className="text-gray-500 text-center py-4">No batches in progress.</p>}
      {batch && (
        <div className="overflow-x-auto">
          <ol className="flex min-w-[520px]">
            {STEPS.map((step, index) => {
              const done = index < reached || step === 'READY' && index === reached;
              const current = index === reached && !done;
              return (
                <li key={step} aria-current={index === reached ? 'step' : undefined} className="flex-1 relative flex flex-col items-center gap-3 text-[10px] font-bold tracking-wider">
                  {index > 0 && <div className={`absolute top-4 right-1/2 w-full h-0.5 ${index <= reached ? 'bg-terracotta-600' : 'bg-gray-200'}`} />}
                  <div className={`relative w-8 h-8 rounded-full flex items-center justify-center border-2 ${done ? 'bg-terracotta-600 border-terracotta-600 text-white' : current ? 'bg-white border-terracotta-600 text-terracotta-600' : 'bg-gray-50 border-gray-200 text-gray-300'}`}>
                    {current ? <MoreHorizontal className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  </div>
                  <span className={done ? 'text-brown-900' : current ? 'text-terracotta-600' : 'text-gray-400'}>{step}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
