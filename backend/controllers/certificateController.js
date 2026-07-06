const Certificate = require('../models/Certificate');
const PDFDocument = require('pdfkit');

const getMyCertificates = async (req, res) => {
  const certs = await Certificate.find({ student: req.user._id })
    .populate('course', 'title instructor')
    .populate({ path: 'course', populate: { path: 'instructor', select: 'name' } });
  res.json(certs);
};

const downloadCertificate = async (req, res) => {
  const cert = await Certificate.findById(req.params.id)
    .populate('student', 'name')
    .populate({ path: 'course', populate: { path: 'instructor', select: 'name' } });

  if (!cert) return res.status(404).json({ message: 'Certificate not found' });
  if (cert.student._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not authorized' });

  const doc = new PDFDocument({ 
    size: 'A4', 
    layout: 'landscape', 
    margin: 0 // We'll manage margins manually for full control
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=Certificate-${cert.certificateId}.pdf`);
  doc.pipe(res);

  const width = doc.page.width;
  const height = doc.page.height;

  // 1. Decorative Background
  doc.rect(0, 0, width, height).fill('#ffffff');
  
  // Outer Border
  doc.rect(20, 20, width - 40, height - 40).lineWidth(2).stroke('#1e293b');
  // Inner Border
  doc.rect(30, 30, width - 60, height - 60).lineWidth(1).stroke('#94a3b8');

  // Corner Accents (Modern geometric look)
  doc.fillColor('#4f46e5').rect(20, 20, 100, 10).fill();
  doc.fillColor('#4f46e5').rect(20, 20, 10, 100).fill();
  
  doc.fillColor('#4f46e5').rect(width - 120, height - 30, 100, 10).fill();
  doc.fillColor('#4f46e5').rect(width - 30, height - 120, 10, 100).fill();

  // 2. Logo / Platform Name
  doc.fillColor('#4f46e5').fontSize(24).font('Helvetica-Bold')
    .text('SmartLearn', 60, 60);
  doc.fillColor('#94a3b8').fontSize(10).font('Helvetica')
    .text('E-Learning Excellence', 60, 85);

  // 3. Main Title
  doc.fillColor('#1e293b').fontSize(48).font('Helvetica-Bold')
    .text('CERTIFICATE', 0, 140, { align: 'center', characterSpacing: 2 });
  
  doc.fillColor('#64748b').fontSize(16).font('Helvetica')
    .text('OF COMPLETION', 0, 195, { align: 'center', characterSpacing: 4 });

  // 4. Content
  doc.fillColor('#334155').fontSize(18).font('Helvetica')
    .text('This is to certify that', 0, 250, { align: 'center' });

  doc.fillColor('#0f172a').fontSize(36).font('Helvetica-Bold')
    .text(cert.student.name.toUpperCase(), 0, 280, { align: 'center' });

  doc.fillColor('#334155').fontSize(18).font('Helvetica')
    .text('has successfully completed the course', 0, 340, { align: 'center' });

  doc.fillColor('#4f46e5').fontSize(26).font('Helvetica-Bold')
    .text(cert.course.title, 0, 370, { align: 'center' });

  // 5. Footer Details
  const footerY = 460;
  
  // Instructor Side
  doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold')
    .text(cert.course.instructor?.name || 'Authorized Instructor', 100, footerY);
  doc.rect(100, footerY + 20, 200, 1).fill('#cbd5e1');
  doc.fillColor('#64748b').fontSize(10).font('Helvetica')
    .text('INSTRUCTOR', 100, footerY + 30);

  // Date Side
  const dateStr = new Date(cert.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold')
    .text(dateStr, width - 300, footerY);
  doc.rect(width - 300, footerY + 20, 200, 1).fill('#cbd5e1');
  doc.fillColor('#64748b').fontSize(10).font('Helvetica')
    .text('DATE ISSUED', width - 300, footerY + 30);

  // 6. Verification Badge (Digital Signature Simulation)
  doc.fillColor('#f8fafc').rect(width / 2 - 50, height - 100, 100, 40).fill();
  doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
    .text(`VERIFY AT: smart-learn.com/verify/${cert.certificateId}`, 0, height - 60, { align: 'center' });
  
  doc.fillColor('#cbd5e1').fontSize(7).font('Helvetica')
    .text(`Certificate ID: ${cert.certificateId}`, 0, height - 45, { align: 'center' });

  doc.end();
};

const verifyCertificate = async (req, res) => {
  const cert = await Certificate.findOne({ certificateId: req.params.certId })
    .populate('student', 'name')
    .populate('course', 'title');
  if (!cert) return res.status(404).json({ message: 'Certificate not found or invalid' });
  res.json({ valid: true, student: cert.student.name, course: cert.course.title, issuedAt: cert.issuedAt });
};

module.exports = { getMyCertificates, downloadCertificate, verifyCertificate };
