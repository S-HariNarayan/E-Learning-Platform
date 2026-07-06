import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FiCheckCircle, FiXCircle, FiSearch } from 'react-icons/fi';
import { certificateAPI } from '../api/services';

export default function VerifyCertificate() {
  const { certId } = useParams();
  const [id, setId] = useState(certId || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const verify = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await certificateAPI.verify(id);
      setResult(res.data);
    } catch { setError('Certificate not found or invalid.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 text-center">Verify Certificate</h1>
      <p className="text-gray-500 dark:text-gray-400 text-center mb-8">Enter a certificate ID to verify its authenticity</p>
      <form onSubmit={verify} className="flex gap-2 mb-6">
        <input className="input flex-1" placeholder="Certificate ID" value={id} onChange={e => setId(e.target.value)} required />
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          <FiSearch /> {loading ? '...' : 'Verify'}
        </button>
      </form>
      {result && (
        <div className="card p-6 text-center border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10">
          <FiCheckCircle className="text-green-500 text-4xl mx-auto mb-3" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Valid Certificate</h2>
          <p className="text-gray-700 dark:text-gray-300"><strong>{result.student}</strong> completed <strong>{result.course}</strong></p>
          <p className="text-sm text-gray-500 mt-2">Issued: {new Date(result.issuedAt).toLocaleDateString()}</p>
        </div>
      )}
      {error && (
        <div className="card p-6 text-center border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10">
          <FiXCircle className="text-red-500 text-4xl mx-auto mb-3" />
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}
