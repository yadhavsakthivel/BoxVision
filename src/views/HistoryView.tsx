import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ArrowUpDown, Trash2, Eye, Download, FileSpreadsheet, FileText, AlertCircle, Sparkles } from 'lucide-react';
import { Analysis } from '../types';

interface HistoryViewProps {
  analyses: Analysis[];
  onSelectAnalysis: (analysis: Analysis) => void;
  onDeleteAnalysis: (id: string) => Promise<void>;
}

type SortField = 'timestamp' | 'volume' | 'confidence' | 'accuracy';
type SortOrder = 'asc' | 'desc';

export default function HistoryView({ analyses, onSelectAnalysis, onDeleteAnalysis }: HistoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter and Sort
  const filtered = analyses.filter(item => {
    const term = searchTerm.toLowerCase();
    return (
      item.imageName.toLowerCase().includes(term) ||
      item.volume.toString().includes(term) ||
      item.length.toString().includes(term) ||
      item.width.toString().includes(term) ||
      item.height.toString().includes(term)
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    let fieldA: any = a[sortField];
    let fieldB: any = b[sortField];

    if (sortField === 'timestamp') {
      fieldA = new Date(a.timestamp).getTime();
      fieldB = new Date(b.timestamp).getTime();
    }

    if (fieldA < fieldB) return sortOrder === 'asc' ? -1 : 1;
    if (fieldA > fieldB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteAnalysis(id);
    } catch (e) {
      console.error(e);
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCSV = () => {
    if (analyses.length === 0) return;

    const headers = ['ID', 'Filename', 'Length(cm)', 'Width(cm)', 'Height(cm)', 'Volume(cm3)', 'Confidence(%)', 'Accuracy(%)', 'ProcessingTime(ms)', 'Timestamp'];
    const rows = analyses.map(a => [
      a.id,
      a.imageName,
      a.length,
      a.width,
      a.height,
      a.volume,
      a.confidence,
      a.accuracy,
      a.processingTime,
      a.timestamp
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `boxvision_analysis_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="history_root" className="max-w-6xl mx-auto py-10 px-6 font-sans antialiased text-[#ededed]">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-wider text-white uppercase">
            Measurement History
          </h1>
          <p className="text-[#a3a3a3] text-sm mt-1.5 font-light">
            Audit, inspect, and export all spatial dimensional datasets captured by your account.
          </p>
        </div>

        {analyses.length > 0 && (
          <button
            onClick={handleExportCSV}
            className="w-full md:w-auto px-5 py-3 bg-[#0d0d0d] text-[#ededed] border border-[#262626] rounded-2xl hover:bg-[#141416] hover:border-[#ededed]/30 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer transition-all duration-200"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#00f2fe]" />
            <span>Export CSV Dataset</span>
          </button>
        )}
      </div>

      {analyses.length === 0 ? (
        /* Empty history placeholder card */
        <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-12 text-center max-w-xl mx-auto shadow-2xl">
          <div className="p-4 bg-[#262626] border border-[#262626] rounded-2xl text-[#0072ff] w-12 h-12 flex items-center justify-center mx-auto mb-6">
            <Eye className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="text-lg font-bold text-white uppercase tracking-wider">No box records detected</h3>
          <p className="text-xs text-[#a3a3a3] mt-2 leading-relaxed font-light uppercase tracking-wide">
            Your spatial measurements log is currently empty. Run a new calibration scan inside the upload dashboard to record your first dataset!
          </p>
        </div>
      ) : (
        /* History lists layout */
        <div className="space-y-6">
          
          {/* Filters controls row */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-[#0d0d0d] border border-[#262626] rounded-2xl p-4 shadow-lg">
            
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#a3a3a3] w-4 h-4 self-center mt-3.5" />
              <input
                type="text"
                placeholder="Search by file or dimension metrics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#0a0a0a] border border-[#262626] rounded-xl text-xs focus:outline-none focus:border-[#0072ff] text-white placeholder-[#a3a3a3]/50"
              />
            </div>

            {/* Total log count tag */}
            <span className="text-[10px] font-mono font-semibold text-[#a3a3a3] bg-[#262626] border border-[#262626] px-3 py-1 rounded-full uppercase tracking-wider">
              TOTAL RECORDS: {filtered.length} / {analyses.length}
            </span>

          </div>

          {/* Table list log board */}
          <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs text-[#a3a3a3]">
                <thead>
                  <tr className="bg-[#141416]/40 border-b border-[#262626] text-[#a3a3a3] select-none font-bold uppercase tracking-wider">
                    <th className="py-4 px-6 font-bold">Image Source</th>
                    <th className="py-4 px-4 font-bold cursor-pointer hover:text-white" onClick={() => handleSort('timestamp')}>
                      <div className="flex items-center space-x-1">
                        <span>Timestamp</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th className="py-4 px-4 font-bold">Dimensions (L × W × H)</th>
                    <th className="py-4 px-4 font-bold cursor-pointer hover:text-white text-right" onClick={() => handleSort('volume')}>
                      <div className="flex items-center justify-end space-x-1">
                        <span>Volume</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th className="py-4 px-4 font-bold cursor-pointer hover:text-white text-center" onClick={() => handleSort('confidence')}>
                      <div className="flex items-center justify-center space-x-1">
                        <span>Confidence</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th className="py-4 px-4 font-bold cursor-pointer hover:text-white text-center" onClick={() => handleSort('accuracy')}>
                      <div className="flex items-center justify-center space-x-1">
                        <span>Accuracy</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th className="py-4 px-6 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262626]/40 text-[#ededed]">
                  <AnimatePresence>
                    {sorted.map((item) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="hover:bg-[#141416]/20 transition-colors"
                      >
                        {/* Image Preview / Details */}
                        <td className="py-4 px-6 font-semibold flex items-center space-x-3.5">
                          {item.imageBase64 ? (
                            <img
                              src={item.imageBase64}
                              alt="Scan Thumbnail"
                              className="w-10 h-10 object-cover rounded-xl bg-black/40 border border-[#262626]"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-[#0a0a0a] border border-[#262626] rounded-xl flex items-center justify-center">
                              <FileSpreadsheet className="w-5 h-5 text-[#a3a3a3]" />
                            </div>
                          )}
                          <div className="truncate max-w-[140px] md:max-w-[180px]">
                            <h4 className="font-bold text-white truncate uppercase tracking-wider">{item.imageName}</h4>
                            <span className="text-[10px] text-[#a3a3a3] block mt-0.5 font-mono">ID: #{item.id.substring(0, 8).toUpperCase()}</span>
                          </div>
                        </td>

                        {/* Date Created */}
                        <td className="py-4 px-4 font-mono text-[11px] text-[#a3a3a3]">
                          {new Date(item.timestamp).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                        </td>

                        {/* Dimensions Block */}
                        <td className="py-4 px-4 font-mono text-[11px] text-[#a3a3a3]">
                          {item.length.toFixed(1)} × {item.width.toFixed(1)} × {item.height.toFixed(1)} cm
                        </td>

                        {/* Calculated Volume */}
                        <td className="py-4 px-4 text-right font-bold font-mono text-white">
                          {item.volume.toLocaleString()} cm³
                        </td>

                        {/* Confidence Index */}
                        <td className="py-4 px-4 text-center">
                          <span className="inline-block px-2.5 py-1 bg-[#262626] border border-[#262626] text-[#0072ff] font-bold font-mono text-[10px] rounded-full uppercase tracking-wider">
                            {item.confidence.toFixed(0)}%
                          </span>
                        </td>

                        {/* Accuracy index */}
                        <td className="py-4 px-4 text-center">
                          <span className="inline-block px-2.5 py-1 bg-[#262626] border border-[#262626] text-[#00f2fe] font-bold font-mono text-[10px] rounded-full uppercase tracking-wider">
                            {item.accuracy.toFixed(0)}%
                          </span>
                        </td>

                        {/* Actions buttons */}
                        <td className="py-4 px-6 text-right space-x-1.5 font-semibold">
                          <button
                            onClick={() => onSelectAnalysis(item)}
                            className="p-2 bg-[#0a0a0a] border border-[#262626] hover:border-[#0072ff] hover:text-[#0072ff] text-[#a3a3a3] rounded-xl transition-all inline-flex cursor-pointer"
                            title="Inspect 3D wireframe"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          <button
                            disabled={deletingId === item.id}
                            onClick={() => handleDelete(item.id)}
                            className="p-2 bg-[#0a0a0a] border border-[#262626] hover:border-red-500 hover:text-red-500 text-[#a3a3a3] rounded-xl transition-all inline-flex cursor-pointer"
                            title="Delete record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
