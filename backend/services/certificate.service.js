const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const storageService = require('./cloudflare.service');
const Certificate = require('../models/Certificate');

// Coursio logo (shared from the frontend public folder) used on certificates
const LOGO_PATH = path.join(__dirname, '..', '..', 'frontend', 'public', 'coursiologoh.png');

class CertificateService {
  async generateCertificate(enrollment, student, course, instructor) {
    const cert = await Certificate.create({
      student: student._id,
      course: course._id,
      enrollment: enrollment._id,
      studentName: student.name,
      courseTitle: course.title,
      instructorName: instructor.name
    });

    cert.verificationUrl = `${process.env.CLIENT_URL}/verify/${cert.certificateId}`;
    const qrDataUrl = await QRCode.toDataURL(cert.verificationUrl);

    const pdfBuffer = await this._createPDF(cert, qrDataUrl);

    const result = await storageService.uploadBuffer(pdfBuffer, {
      folder: 'coursio/certificates',
      resource_type: 'raw',
      public_id: `cert_${cert.certificateId}`
    });

    cert.pdfUrl = result.secure_url;
    await cert.save();

    return cert;
  }

  _createPDF(cert, qrDataUrl) {
    return new Promise((resolve) => {
      const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 0 });
      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      const W = doc.page.width;
      const H = doc.page.height;
      const cx = W / 2;
      const NAVY = '#0F172A', BLUE = '#1E73FF', SLATE = '#64748B', FAINT = '#94A3B8', LINE = '#CBD5E1';

      // ── Background + double border ──
      doc.rect(0, 0, W, H).fill('#ffffff');
      doc.lineWidth(3).strokeColor(BLUE).rect(26, 26, W - 52, H - 52).stroke();
      doc.lineWidth(1).strokeColor(LINE).rect(36, 36, W - 72, H - 72).stroke();

      // ── Logo (graceful fallback to wordmark) ──
      let cursor = 64;
      try {
        if (fs.existsSync(LOGO_PATH)) {
          const logoW = 150;
          doc.image(LOGO_PATH, cx - logoW / 2, cursor, { width: logoW });
          cursor += 64;
        } else { throw new Error('no logo'); }
      } catch {
        doc.font('Helvetica-Bold').fontSize(30).fillColor(NAVY).text('Coursio', 0, cursor + 8, { align: 'center', width: W });
        cursor += 56;
      }

      // ── Eyebrow ──
      doc.y = cursor + 22;
      doc.font('Helvetica-Bold').fontSize(13).fillColor(BLUE)
        .text('CERTIFICATE OF COMPLETION', { align: 'center', width: W, characterSpacing: 3 });

      // ── Body ──
      doc.moveDown(1.6);
      doc.font('Helvetica').fontSize(14).fillColor(SLATE).text('This is to certify that', { align: 'center', width: W });

      doc.moveDown(0.9);
      doc.font('Helvetica-Bold').fontSize(34).fillColor(NAVY).text(cert.studentName, { align: 'center', width: W });

      // divider under the name
      doc.moveDown(0.5);
      const lineY = doc.y;
      doc.lineWidth(1.5).strokeColor(BLUE).moveTo(cx - 120, lineY).lineTo(cx + 120, lineY).stroke();

      doc.moveDown(1.1);
      doc.font('Helvetica').fontSize(14).fillColor(SLATE).text('has successfully completed the course', { align: 'center', width: W });

      doc.moveDown(0.8);
      doc.font('Helvetica-Bold').fontSize(23).fillColor(BLUE).text(cert.courseTitle, { align: 'center', width: W });

      // ── Footer: instructor (left) · QR (center) · date (right) ──
      const footY = H - 132;
      // instructor
      doc.lineWidth(1).strokeColor(LINE).moveTo(120, footY).lineTo(300, footY).stroke();
      doc.font('Helvetica-Bold').fontSize(12).fillColor(NAVY).text(cert.instructorName, 120, footY + 8, { width: 180, align: 'center' });
      doc.font('Helvetica').fontSize(9).fillColor(FAINT).text('Instructor', 120, footY + 26, { width: 180, align: 'center' });
      // date
      const dateStr = new Date(cert.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      doc.lineWidth(1).strokeColor(LINE).moveTo(W - 300, footY).lineTo(W - 120, footY).stroke();
      doc.font('Helvetica-Bold').fontSize(12).fillColor(NAVY).text(dateStr, W - 300, footY + 8, { width: 180, align: 'center' });
      doc.font('Helvetica').fontSize(9).fillColor(FAINT).text('Date Issued', W - 300, footY + 26, { width: 180, align: 'center' });
      // QR (center)
      const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');
      const qrW = 66;
      doc.image(qrBuffer, cx - qrW / 2, footY - 12, { width: qrW });

      // ── Certificate ID (bottom center) ──
      doc.font('Helvetica').fontSize(9).fillColor(FAINT)
        .text(`Certificate ID: ${cert.certificateId}  ·  Verify at coursio /verify`, 0, H - 56, { align: 'center', width: W });

      doc.end();
    });
  }
}

module.exports = new CertificateService();
