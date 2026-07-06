import { useEffect, useState } from 'react';
import { FiDownload, FiAward } from 'react-icons/fi';
import { certificateAPI } from '../api/services';
import Spinner from '../components/common/Spinner';
import toast from 'react-hot-toast';

export default function CertificatePage() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    certificateAPI.getMyCertificates().then(r => setCerts(r.data)).catch(() => toast.error('Failed to load certificates'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (cert) => {
    try {
      toast.loading('Generating PDF...', { id: 'download-cert' });
      const res = await certificateAPI.download(cert._id);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `Certificate-${cert.course?.title?.replace(/\s+/g, '_')}-${cert.certificateId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Certificate downloaded!', { id: 'download-cert' });
    } catch (err) { 
      toast.error('Download failed. Please try again.', { id: 'download-cert' });
      console.error('Download error:', err);
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Certificates</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">{certs.length} certificate{certs.length !== 1 ? 's' : ''} earned</p>

      {certs.length === 0 ? (
        <div className="text-center py-16 card">
          <FiAward className="text-6xl text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Complete a course to earn your first certificate!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certs.map(cert => (
            <div key={cert._id} className="card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border-primary-200 dark:border-primary-800">
              <div className="flex items-start justify-between mb-4">
                <FiAward className="text-primary-600 text-3xl" />
                <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Completed</span>
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-1">{cert.course?.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Instructor: {cert.course?.instructor?.name}</p>
              <p className="text-xs text-gray-400 mb-4">Issued: {new Date(cert.issuedAt).toLocaleDateString()}</p>
              <p className="text-xs text-gray-400 font-mono mb-4">ID: {cert.certificateId}</p>
              <button onClick={() => handleDownload(cert)} className="btn-primary flex items-center gap-2 text-sm w-full justify-center">
                <FiDownload size={14} /> Download PDF
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
